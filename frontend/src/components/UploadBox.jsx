import { useState } from "react";
import { FileText } from "lucide-react";
import { API } from "../config";

export default function UploadBox({ onDone, embedded = false }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  function pick(f) {
    if (!f) return;
    setFile(f);
    setError("");
  }

  async function handleUpload() {
    if (!file) return;
    setLoading(true);
    setError("");
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch(`${API}/upload`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Upload failed");
      onDone(data, file.name);
    } catch (e) {
      setError(e.message === "Failed to fetch" ? "Can't reach the server. Is the backend running?" : e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={embedded ? "" : "max-w-xl mx-auto mt-12 bg-gray-900 border border-gray-800 rounded-2xl p-8"}>
      <h2 className="text-2xl font-semibold text-gray-50">Analyze your customer reviews</h2>
      <p className="mt-2 text-gray-400">
        Upload a CSV and ReviewRadar will classify sentiment and find what customers
        complain about.
      </p>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pick(e.dataTransfer.files[0]);
        }}
        className={`mt-6 flex flex-col items-center justify-center border-2 border-dashed rounded-xl py-10 cursor-pointer transition ${
          dragging
            ? "border-indigo-400 bg-indigo-950/30"
            : "border-gray-700 hover:border-indigo-400 hover:bg-indigo-950/30"
        }`}
      >
        <FileText size={28} className="text-gray-400" />
        <span className="mt-2 text-sm font-medium text-gray-200">
          {file ? file.name : "Click to choose a CSV file, or drag it here"}
        </span>
        <span className="text-xs text-gray-500 mt-1">
          Needs a column named Text, review or review_text
        </span>
        <input
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(e) => pick(e.target.files[0])}
        />
      </label>

      {error && (
        <p className="mt-4 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        onClick={handleUpload}
        disabled={!file || loading}
        className="mt-6 w-full bg-indigo-500 text-white font-medium py-2.5 rounded-lg hover:bg-indigo-400 disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed transition"
      >
        {loading ? "Analyzing reviews..." : "Analyze reviews"}
      </button>
    </div>
  );
}