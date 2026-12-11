import re
import nltk
from nltk.corpus import stopwords

nltk.download("stopwords", quiet=True)

# Words we KEEP even though they are stopwords, because they change the meaning
KEEP = {"not", "no", "nor", "but", "very", "too", "only", "against"}
STOP_WORDS = set(stopwords.words("english")) - KEEP


def clean_text(text):
    text = text.lower()                          # lowercase
    text = re.sub(r"<.*?>", " ", text)           # remove HTML tags
    text = re.sub(r"[^a-z\s]", "", text)         # keep only letters and spaces
    words = text.split()                         # split into words
    words = [w for w in words if w not in STOP_WORDS]
    return " ".join(words)
def make_label(score):
    if score <= 2:
        return "negative"
    elif score == 3:
        return "neutral"
    return "positive"