import io


import joblib
import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from preprocessing import clean_text, make_label
from analysis import add_themes, theme_counts, top_complaints
from sklearn.metrics import accuracy_score, classification_report

app = FastAPI(title="ReviewRadar API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("model.pkl")
vectorizer = joblib.load("vectorizer.pkl")

RESULTS_FILE = "data/results.csv"
TEXT_COLUMNS = ["text", "review", "reviews", "review_text"]


@app.get("/")
def health():
    return {"status": "ok", "message": "ReviewRadar API is running"}


@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    # 1. Check the file type
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Please upload a .csv file")

    # 2. Read the CSV into a DataFrame
    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read this CSV file")

    # 3. Find the column that holds the review text
    text_col = next((c for c in df.columns if c.lower() in TEXT_COLUMNS), None)
    if text_col is None:
        raise HTTPException(
            status_code=400,
            detail="CSV needs a review column named Text, review or review_text",
        )
    df = df.rename(columns={text_col: "Text"})
    df = df.dropna(subset=["Text"])

    # 4. Clean the text and drop reviews that became empty
    df["clean_text"] = df["Text"].astype(str).apply(clean_text)
    df = df[df["clean_text"].str.strip() != ""].reset_index(drop=True)
    if df.empty:
        raise HTTPException(status_code=400, detail="No usable reviews found")

    # 5. Predict sentiment
    df["sentiment"] = model.predict(vectorizer.transform(df["clean_text"]))

    # 6. If the CSV has star ratings, keep the real label for error analysis
    if "Score" in df.columns:
        df["actual"] = df["Score"].apply(make_label)

    # 7. Save the results so other endpoints can use them
    df = add_themes(df)
    df.to_csv(RESULTS_FILE, index=False)

    return {
        "total_reviews": len(df),
        "sentiment_counts": df["sentiment"].value_counts().to_dict(),
        "preview": df[["Text", "sentiment"]].head(10).to_dict(orient="records"),
    }

def load_results():
    try:
     return pd.read_csv(RESULTS_FILE)
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Upload a CSV first")


@app.get("/stats")
def stats():
    df = load_results()
    return {
        "total_reviews": len(df),
        "sentiment_counts": df["sentiment"].value_counts().to_dict(),
    }


@app.get("/themes")
def themes():
    df = load_results()
    return {"themes": theme_counts(df), "top_complaints": top_complaints(df)}


@app.get("/metrics")
def metrics():
    df = load_results()
    if "actual" not in df.columns:
        return {"available": False, "message": "CSV has no Score column"}
    report = classification_report(df["actual"], df["sentiment"], output_dict=True, zero_division=0)
    return {
        "available": True,
        "accuracy": round(accuracy_score(df["actual"], df["sentiment"]), 3),
        "report": report,
    }


@app.get("/wrong")
def wrong(limit: int = 20):
    df = load_results()
    if "actual" not in df.columns:
        return {"available": False, "reviews": []}
    bad = df[df["actual"] != df["sentiment"]].head(limit)
    return {
        "available": True,
        "reviews": bad[["Text", "actual", "sentiment"]].to_dict(orient="records"),
    }
@app.get("/reviews")
def reviews(sentiment: str = "all", limit: int = 100):
    df = load_results()
    if sentiment != "all":
        df = df[df["sentiment"] == sentiment]
    return {
        "total": len(df),
        "reviews": df[["Text", "sentiment"]].head(limit).to_dict(orient="records"),
    }