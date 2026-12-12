import { useEffect, useState } from "react";
import { API, tidy } from "../config";
const BADGE = {
  positive: "bg-green-500/15 text-green-400",
  neutral: "bg-amber-500/15 text-amber-400",
  negative: "bg-red-500/15 text-red-400",
};

export default function ReviewTable() {
  const [filter, setFilter] = useState("all");
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    fetch(`${API}/reviews?sentiment=${filter}&limit=50`)
      .then((r) => r.json())
      .then((d) => {
        setRows(d.reviews);
        setTotal(d.total);
      })
      .catch(() => setError("Could not load reviews"));
  }, [filter]);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-gray-800">
        <div>
          <h3 className="font-semibold text-gray-50">Review explorer</h3>
          <p className="text-sm text-gray-400">
            Showing {rows.length} of {total} reviews
          </p>
        </div>
        <div className="flex gap-1 bg-[#0b0f1a] p-1 rounded-lg">
          {["all", "positive", "neutral", "negative"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 text-sm rounded-md capitalize transition ${
                filter === f ? "bg-indigo-900 text-indigo-200" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="px-5 py-4 text-sm text-red-400">{error}</p>}

      <ul className="divide-y divide-gray-800 max-h-96 overflow-y-auto">
        {rows.map((r, i) => (
          <li key={i} className="flex gap-4 px-5 py-3">
            <span
              className={`h-fit text-xs font-medium px-2.5 py-1 rounded-full capitalize ${BADGE[r.sentiment]}`}
            >
              {r.sentiment}
            </span>
            <p className="text-sm text-gray-300 line-clamp-2">{tidy(r.Text)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}