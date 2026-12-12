import { useState } from "react";
import Sidebar from "./components/Sidebar";
import UploadBox from "./components/UploadBox";
import StatCards from "./components/StatCards";
import SentimentChart from "./components/SentimentChart";
import ThemeChart from "./components/ThemeChart";
import ComplaintsCard from "./components/ComplaintsCard";
import MetricsCard from "./components/MetricsCard";
import ReviewTable from "./components/ReviewTable";
import WrongPredictions from "./components/WrongPredictions";
import InsightCards from "./components/InsightCards";
import NeedsAttention from "./components/NeedsAttention";
import PhraseCard from "./components/PhraseCard";
import SentimentMixChart from "./components/SentimentMixChart";
import ConfusionMatrix from "./components/ConfusionMatrix";
import RatingChart from "./components/RatingChart";



const TITLES = {
  overview: { title: "Overview", subtitle: "Sentiment and topics at a glance" },
  reviews: { title: "Reviews", subtitle: "Browse every review with its predicted sentiment" },
  themes: { title: "Themes", subtitle: "What customers talk about and complain about" },
  model: { title: "Model", subtitle: "How well the predictions match the star ratings" },
};

function App() {
  const [summary, setSummary] = useState(null);
  const [fileName, setFileName] = useState("");
  const [page, setPage] = useState("overview");

  function handleDone(data, name) {
    setSummary(data);
    setFileName(name);
    setPage("overview");
  }

  function handleNewUpload() {
    setSummary(null);
    setPage("overview");
  }

  return (
    <div className="min-h-screen flex bg-[#0b0f1a] text-gray-200">
      <Sidebar
        page={page}
        onNavigate={setPage}
        onUploadClick={handleNewUpload}
        hasData={!!summary}
      />

      <main className="flex-1 min-w-0 p-6 md:p-8">
        {!summary ? (
          <UploadBox onDone={handleDone} />
        ) : (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-gray-50">{TITLES[page].title}</h1>
              <p className="text-sm text-gray-400">
                {TITLES[page].subtitle} · {fileName} · {summary.total_reviews} reviews
              </p>
            </div>

           {page === "overview" && (
  <>
    <StatCards summary={summary} />
    <InsightCards summary={summary} />
    <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
      <div className="xl:col-span-2">
        <SentimentChart summary={summary} />
      </div>
      <div className="xl:col-span-3">
        <ThemeChart summary={summary} />
      </div>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
  <RatingChart summary={summary} />
  <NeedsAttention summary={summary} onViewAll={() => setPage("reviews")} />
</div>
  </>
)}
            {page === "reviews" && <ReviewTable />}

            {page === "themes" && (
  <>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <ThemeChart summary={summary} />
      <SentimentMixChart summary={summary} />
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <PhraseCard
        summary={summary}
        title="Top complaint phrases"
        subtitle="Most repeated word pairs in negative reviews"
        field="top_complaints"
        color="bg-red-500"
      />
      <PhraseCard
        summary={summary}
        title="Top praise phrases"
        subtitle="Most repeated word pairs in positive reviews"
        field="top_praise"
        color="bg-green-500"
      />
    </div>
  </>
)}

           {page === "model" && (
  <>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <MetricsCard summary={summary} />
      <ConfusionMatrix summary={summary} />
    </div>
    <WrongPredictions summary={summary} />
  </>
)}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;