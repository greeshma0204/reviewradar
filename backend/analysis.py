import pandas as pd
from sklearn.feature_extraction.text import CountVectorizer

# Theme -> keywords. A review belongs to a theme if it contains any keyword.
THEMES = {
    "taste": ["taste", "flavor", "flavour", "sweet", "bitter", "delicious", "bland", "salty", "fresh", "stale"],
    "price": ["price", "expensive", "cheap", "cost", "value", "money", "overpriced", "worth"],
    "packaging": ["package", "packaging", "box", "bag", "container", "seal", "damaged", "broken", "leaked"],
    "shipping": ["shipping", "shipped", "delivery", "arrived", "late", "delay", "seller"],
    "quality": ["quality", "texture", "ingredients", "healthy", "natural", "artificial"],
}


def add_themes(df):
    """Add one True/False column per theme."""
    words = df["clean_text"].str.split().apply(set)
    for theme, keywords in THEMES.items():
        kw = set(keywords)
        df[theme] = words.apply(lambda w: len(w & kw) > 0)
    return df


def theme_counts(df):
    """For each theme: how many reviews mention it, split by sentiment."""
    result = []
    for theme in THEMES:
        mentioned = df[df[theme]]
        counts = mentioned["sentiment"].value_counts().to_dict()
        result.append({
            "theme": theme,
            "total": int(len(mentioned)),
            "positive": int(counts.get("positive", 0)),
            "neutral": int(counts.get("neutral", 0)),
            "negative": int(counts.get("negative", 0)),
        })
    return result


def top_complaints(df, n=10):
    """Most common two-word phrases in negative reviews."""
    neg = df[df["sentiment"] == "negative"]["clean_text"]
    if len(neg) < 5:
        return []
    cv = CountVectorizer(ngram_range=(2, 2), min_df=2)
    matrix = cv.fit_transform(neg)
    totals = matrix.sum(axis=0).A1
    pairs = sorted(zip(cv.get_feature_names_out(), totals), key=lambda x: -x[1])[:n]
    return [{"phrase": p, "count": int(c)} for p, c in pairs]