# ReviewRadar — Customer Review Sentiment & Feedback Dashboard

**ReviewRadar** is a full-stack machine learning application that turns raw customer reviews into clear, actionable feedback. Upload a CSV file and the app predicts the sentiment of every review, shows which topics customers mention most, and surfaces the phrases they repeat in praise and in complaints. Instead of reading thousands of reviews one by one, a business owner or analyst can see the overall mood, the biggest problems and the strongest points in a few seconds.

Sentiment is predicted by a classifier I trained on 32,000 Amazon reviews (TF-IDF features with Logistic Regression), and Google Gemini turns the findings into a plain-English summary with suggested next steps. When the uploaded file also contains star ratings, the dashboard evaluates the model against them with accuracy, precision, recall, F1 and a confusion matrix, so users can see how far the predictions can be trusted.

---

## 📸 Screenshots

### Upload

<img src="docs/upload-screen.png" alt="Upload screen" width="900">

### Overview

<img src="docs/overview3.png" alt="Overview dashboard, top section" width="900">
<img src="docs/overview2.png" alt="Overview dashboard, rating chart and negative reviews" width="900">

### AI summary

<img src="docs/ai-summary.png" alt="AI-generated summary of customer reviews" width="900">

### Reviews

<img src="docs/reviews.png" alt="Review explorer with search and topic filters" width="900">

### Themes

<img src="docs/themes.png" alt="Theme analysis with complaint and praise phrases" width="900">

### Model evaluation

<img src="docs/model.png" alt="Model metrics and confusion matrix" width="900">

---

## 🚀 Key Features

- **CSV Upload with Validation**: Accepts a CSV with a `Text`, `review` or `review_text` column and returns clear errors for wrong file types, unreadable files or a missing review column.
- **Upload Without Losing Context**: A header button opens an upload popup with drag and drop. The dashboard stays on the current page and refreshes with the new data.
- **Sentiment Classification**: Classifies every review as positive, neutral or negative using TF-IDF features and Logistic Regression with balanced class weights.
- **Overview Page**: Sentiment share cards, automatic insights (most discussed topic, topic with the highest negative share, top complaint phrase), a sentiment donut, a topic chart, a star rating vs prediction chart, and a list of negative reviews to read first.
- **AI Summary**: Gemini reads a sample of up to 100 reviews and writes a two-paragraph summary, what customers like and dislike, suggested actions, and a short note on each topic.
- **Review Explorer**: Keyword search, filters by sentiment and topic, topic tags on every review, and CSV export of the filtered results.
- **Theme Analysis**: Counts how many reviews mention taste, price, packaging, shipping and quality using a keyword dictionary, shown as raw counts and as a percentage mix per topic.
- **Complaint and Praise Phrases**: The most repeated two-word phrases in negative and in positive reviews.
- **Model Evaluation**: When the CSV has a `Score` column (1 to 5 stars), the dashboard shows accuracy, precision, recall, F1, a confusion matrix, and the reviews the model got wrong.

---

## 📊 Model Results

The model was trained on **32,000** Amazon Fine Food reviews and tested on **8,000** reviews it had never seen. Labels come from star ratings: 1-2 negative, 3 neutral, 4-5 positive.

| Experiment                                              | Macro F1 |
| ------------------------------------------------------- | -------- |
| Baseline Logistic Regression                            | 0.52     |
| + balanced class weights                                | 0.58     |
| + keep negations ("not", "no", "but") and richer TF-IDF | 0.63     |
| + 40,000 reviews instead of 15,000                      | **0.66** |

Tuning the regularization strength `C` between 0.5 and 10 changed macro F1 by less than 0.01, so the default was kept.

**Final model on the 8,000-review test set** (accuracy 0.82, macro F1 0.66)

| Class    | Precision | Recall | F1   |
| -------- | --------- | ------ | ---- |
| Negative | 0.63      | 0.73   | 0.68 |
| Neutral  | 0.31      | 0.51   | 0.39 |
| Positive | 0.95      | 0.87   | 0.91 |

**Check through the dashboard on 500 unseen reviews** (accuracy 0.83)

| Class    | Precision | Recall | F1   |
| -------- | --------- | ------ | ---- |
| Negative | 0.60      | 0.66   | 0.63 |
| Neutral  | 0.35      | 0.61   | 0.44 |
| Positive | 0.96      | 0.88   | 0.92 |

---

## ⚠️ Limitations

- **Neutral is the weakest class.** Three-star reviews mix positive and negative words, and the star label itself is often ambiguous.
- **The data is imbalanced.** About 78% of reviews are positive. Balanced class weights improve recall on negative and neutral reviews at the cost of some overall accuracy.
- **Topics use a keyword list.** A word like "late" can be counted outside a shipping context, so topic tags and topic percentages are approximate.
- **Some phrases are generic.** Because negation words are kept in the text, phrases like "would not" or "but not" appear in the phrase lists.
- **The AI summary is based on a sample.** It reads up to 100 reviews, so it can miss rare issues or overstate a single review. Treat it as a starting point and check it against the reviews.
- **Model settings were chosen by looking at the test set.** A stricter setup would use a separate validation set.
- **One user at a time.** Results are saved to a single file on the server.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Tailwind CSS, Recharts, Lucide icons
- **Backend**: Python, FastAPI, Uvicorn
- **ML & Data**: scikit-learn (TF-IDF, Logistic Regression), Pandas, NLTK stopwords, joblib
- **LLM**: Google Gemini API (`google-genai`)

---

## 📁 Repository Structure

```
reviewradar/
├── backend/
│   ├── data/                 # sample CSV and saved metrics
│   ├── main.py               # FastAPI routes
│   ├── analysis.py           # topics, complaint and praise phrases
│   ├── ai_summary.py         # Gemini summary
│   ├── preprocessing.py      # text cleaning and label helper
│   ├── train.py              # trains and saves the model
│   ├── make_test_file.py     # builds a 500-review file the model never saw
│   ├── model.pkl             # trained classifier
│   ├── vectorizer.pkl        # fitted TF-IDF vectorizer
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── components/       # dashboard sections
│       ├── App.jsx           # page navigation
│       └── config.js
├── notebooks/                # data exploration and model experiments
├── docs/                     # screenshots
└── README.md
```

---

## 🔌 API Endpoints

| Endpoint           | Purpose                                                                       |
| ------------------ | ----------------------------------------------------------------------------- |
| `POST /upload`     | Upload a CSV and get sentiment predictions                                    |
| `GET /stats`       | Total reviews and sentiment counts                                            |
| `GET /themes`      | Topic counts, complaint phrases and praise phrases                            |
| `GET /reviews`     | Reviews filtered by sentiment, topic and search text                          |
| `GET /metrics`     | Accuracy, precision, recall, F1 and confusion matrix (needs a `Score` column) |
| `GET /ratings`     | Model predictions grouped by star rating                                      |
| `GET /wrong`       | Reviews where the prediction differs from the star rating                     |
| `POST /ai-summary` | AI-written summary of the uploaded reviews (needs a Gemini API key)           |

Interactive docs are available at `http://127.0.0.1:8000/docs` while the backend runs.

---

## ⚙️ Installation & Development

### 1. Prerequisites

- Python 3.10 or later
- Node.js (LTS)

### 2. Backend

```
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

On Mac or Linux, activate with `source venv/bin/activate`.

### 3. Frontend

Open a second terminal:

```
cd frontend
npm install
npm run dev
```

### 4. Try it

Open http://localhost:5173 and upload `backend/data/sample_reviews.csv`. The CSV needs a review column (`Text`, `review` or `review_text`). Add a `Score` column (1 to 5) to see the evaluation pages.

### 5. Enable the AI summary (optional)

The AI summary needs a free Gemini API key from Google AI Studio. Create a file named `.env` inside `backend` with:

```
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=your_model_name
```

Use a current model name from the [Gemini API quickstart](https://ai.google.dev/gemini-api/docs/quickstart). Restart the backend after creating the file. Never commit this file. The rest of the app works without it.

### 6. Retrain the model (optional)

The trained model is included, so retraining is not required. To retrain, download the **Amazon Fine Food Reviews** dataset from Kaggle, place `Reviews.csv.zip` in `backend/data/`, then run:

```
cd backend
python train.py
```

To build a fresh file of 500 reviews the model never saw, run `python make_test_file.py`.
