import io


import joblib
import pandas as pd
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from preprocessing import clean_text, make_label
from analysis import THEMES, add_themes, theme_counts, top_complaints, top_praise
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from ai_summary import generate_summary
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
    return {
        "themes": theme_counts(df),
        "top_complaints": top_complaints(df),
        "top_praise": top_praise(df),
    }


@app.get("/metrics")
def metrics():
    df = load_results()
    if "actual" not in df.columns:
        return {"available": False, "message": "CSV has no Score column"}
    labels = ["negative", "neutral", "positive"]
    report = classification_report(df["actual"], df["sentiment"], output_dict=True, zero_division=0)
    matrix = confusion_matrix(df["actual"], df["sentiment"], labels=labels)
    return {
        "available": True,
        "accuracy": round(accuracy_score(df["actual"], df["sentiment"]), 3),
        "report": report,
        "labels": labels,
        "matrix": matrix.tolist(),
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
def reviews(sentiment: str = "all", theme: str = "all", q: str = "", limit: int = 50):
    df = load_results()
    if sentiment != "all":
        df = df[df["sentiment"] == sentiment]
    if theme in THEMES:
        df = df[df[theme]]
    if q.strip():
        df = df[df["Text"].str.contains(q.strip(), case=False, na=False, regex=False)]

    rows = []
    for _, row in df.head(limit).iterrows():
        rows.append({
            "Text": row["Text"],
            "sentiment": row["sentiment"],
            "themes": [t for t in THEMES if bool(row[t])],
        })
    return {"total": len(df), "reviews": rows}
@app.get("/ratings")
def ratings():
    df = load_results()
    if "Score" not in df.columns:
        return {"available": False, "ratings": []}
    scores = pd.to_numeric(df["Score"], errors="coerce")
    out = []
    for star in range(1, 6):
        counts = df[scores == star]["sentiment"].value_counts().to_dict()
        out.append({
            "stars": f"{star} star",
            "positive": int(counts.get("positive", 0)),
            "neutral": int(counts.get("neutral", 0)),
            "negative": int(counts.get("negative", 0)),
        })
    return {"available": True, "ratings": out}
@app.post("/ai-summary")
def ai_summary():
    df = load_results()
    return generate_summary(df)