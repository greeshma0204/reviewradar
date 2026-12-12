import pandas as pd

df = pd.read_csv("data/Reviews.csv.zip")
df = df[["Text", "Score"]].dropna()

used = df.sample(40000, random_state=42)          # the reviews used for training
unseen = df.drop(used.index).sample(500, random_state=1)
unseen.to_csv("data/unseen_reviews.csv", index=False)
print(unseen.shape)