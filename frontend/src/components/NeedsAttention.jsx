import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { API, tidy } from "../config";

export default function NeedsAttention({ summary, onViewAll }) {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    fetch(`${API}/reviews?sentiment=negative&limit=5`)
      .then((r) => r.json())
      .then((d) => {
        setRows(d.reviews);
        setTotal(d.total);
      })
      .catch(() => setError("Could not load negative reviews"));
  }, [summary]);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
        <div>
          <h3 className="font-semibold text-gray-50">Needs attention</h3>
          <p className="text-sm text-gray-400">
            Negative reviews to read first ({total} in total)
          </p>
        </div>
        <button
          onClick={onViewAll}
          className="flex items-center gap-1 text-sm font-medium text-indigo-300 hover:text-indigo-200"
        >
          View all <ArrowRight size={15} />
        </button>
      </div>

      {error && <p className="px-5 py-4 text-sm text-red-400">{error}</p>}
      {!error && rows.length === 0 && (
        <p className="px-5 py-4 text-sm text-gray-500">No negative reviews found.</p>
      )}

      <ul className="divide-y divide-gray-800">
        {rows.map((r, i) => (
          <li key={i} className="flex gap-4 px-5 py-3">
            <span className="h-fit text-xs font-medium px-2.5 py-1 rounded-full bg-red-500/15 text-red-400">
              Negative
            </span>
            <p className="text-sm text-gray-300 line-clamp-2">{tidy(r.Text)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}