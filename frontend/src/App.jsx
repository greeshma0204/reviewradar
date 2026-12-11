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

function App() {
  const [summary, setSummary] = useState(null);
  const [fileName, setFileName] = useState("");

  function handleDone(data, name) {
    setSummary(data);
    setFileName(name);
  }

  return (
    <div className="min-h-screen flex bg-[#0b0f1a] text-gray-200">
      <Sidebar onUploadClick={() => setSummary(null)} />

      <main className="flex-1 min-w-0 p-6 md:p-8">
        {!summary ? (
          <UploadBox onDone={handleDone} />
        ) : (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold text-gray-50">Overview</h1>
              <p className="text-sm text-gray-400">
                {fileName} · {summary.total_reviews} reviews analyzed
              </p>
            </div>
            <StatCards summary={summary} />
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
              <div className="xl:col-span-2">
                <SentimentChart summary={summary} />
              </div>
              <div className="xl:col-span-3">
                <ThemeChart summary={summary} />
              </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ComplaintsCard summary={summary} />
              <MetricsCard summary={summary} />
            </div>
            <ReviewTable />
            <WrongPredictions summary={summary} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;