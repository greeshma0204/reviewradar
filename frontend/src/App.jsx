import { useState } from "react";
import { Upload, FileText } from "lucide-react";
import Sidebar from "./components/Sidebar";
import UploadBox from "./components/UploadBox";
import UploadModal from "./components/UploadModal";
import StatCards from "./components/StatCards";
import InsightCards from "./components/InsightCards";
import AiSummary from "./components/AiSummary";
import SentimentChart from "./components/SentimentChart";
import ThemeChart from "./components/ThemeChart";
import SentimentMixChart from "./components/SentimentMixChart";
import PhraseCard from "./components/PhraseCard";
import RatingChart from "./components/RatingChart";
import NeedsAttention from "./components/NeedsAttention";
import ReviewTable from "./components/ReviewTable";
import MetricsCard from "./components/MetricsCard";
import ConfusionMatrix from "./components/ConfusionMatrix";
import WrongPredictions from "./components/WrongPredictions";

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
  const [showUpload, setShowUpload] = useState(false);
  const [uploadId, setUploadId] = useState(0);

  function handleDone(data, name) {
    setSummary(data);
    setFileName(name);
    setUploadId((n) => n + 1); // forces every page to reload its data
    setShowUpload(false);
  }

  return (
    <div className="min-h-screen flex bg-[#0b0f1a] text-gray-200">
      <Sidebar
        page={page}
        onNavigate={setPage}
        onUploadClick={() => setShowUpload(true)}
        hasData={!!summary}
      />

      <main className="flex-1 min-w-0 p-6 md:p-8">
        {!summary ? (
          <UploadBox onDone={handleDone} />
        ) : (
          <div key={uploadId} className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold text-gray-50">{TITLES[page].title}</h1>
                <p className="text-sm text-gray-400">{TITLES[page].subtitle}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden sm:flex items-center gap-2 text-sm text-gray-300 bg-gray-900 border border-gray-800 rounded-lg px-3 py-2">
                  <FileText size={15} className="text-gray-400" />
                  {fileName} · {summary.total_reviews} reviews
                </span>
                <button
                  onClick={() => setShowUpload(true)}
                  className="flex items-center gap-2 text-sm font-medium bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg px-4 py-2 transition"
                >
                  <Upload size={15} /> Upload new file
                </button>
              </div>
            </div>

            {page === "overview" && (
              <>
                <StatCards summary={summary} />
                <InsightCards summary={summary} />
                <AiSummary />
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

      {showUpload && <UploadModal onDone={handleDone} onClose={() => setShowUpload(false)} />}
    </div>
  );
}

export default App;