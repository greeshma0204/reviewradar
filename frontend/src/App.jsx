import { useState } from "react";
import Sidebar from "./components/Sidebar";
import UploadBox from "./components/UploadBox";
import StatCards from "./components/StatCards";
import ReviewTable from "./components/ReviewTable";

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
            <ReviewTable />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;