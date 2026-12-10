import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer

from preprocessing import clean_text


def make_label(score):
    if score <= 2:
        return "negative"
    elif score == 3:
        return "neutral"
    return "positive"


# 1. Load data (change the file name if yours is different)
df = pd.read_csv("data/Reviews.csv.zip")
df = df[["Text", "Score"]].dropna()
df = df.sample(40000, random_state=42)

# 2. Labels and cleaning
df["label"] = df["Score"].apply(make_label)
print("Cleaning text, please wait...")
df["clean_text"] = df["Text"].apply(clean_text)
print(df["label"].value_counts())

# 3. Train/test split (80/20)
X_train, X_test, y_train, y_test = train_test_split(
    df["clean_text"], df["label"],
    test_size=0.2, random_state=42, stratify=df["label"]
)

# 4. TF-IDF
vectorizer = TfidfVectorizer(max_features=20000, ngram_range=(1, 2), min_df=2, sublinear_tf=True)
X_train_tfidf = vectorizer.fit_transform(X_train)
X_test_tfidf = vectorizer.transform(X_test)

print("Train shape:", X_train_tfidf.shape)
print("Test shape:", X_test_tfidf.shape)
import joblib
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report

# 5. Train the model (balanced = rare classes count more)
model = LogisticRegression(max_iter=1000, class_weight="balanced")
model.fit(X_train_tfidf, y_train)

# 6. Evaluate on the hidden test reviews
y_pred = model.predict(X_test_tfidf)
print("Accuracy:", round(accuracy_score(y_test, y_pred), 3))
report = classification_report(y_test, y_pred)
print(report)

# 7. Save the metrics so the dashboard can show them later
with open("data/metrics.txt", "w") as f:
    f.write(report)

# 8. Save the model and vectorizer
joblib.dump(model, "model.pkl")
joblib.dump(vectorizer, "vectorizer.pkl")
print("Saved model.pkl and vectorizer.pkl")