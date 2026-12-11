import { useEffect, useState } from "react";
import { API } from "../config";

export default function ComplaintsCard({ summary }) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    fetch(`${API}/themes`)
      .then((r) => r.json())
      .then((d) => setItems(d.top_complaints))
      .catch(() => setError("Could not load complaints"));
  }, [summary]);

  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="font-semibold text-gray-50">Top complaint phrases</h3>
      <p className="text-sm text-gray-400">Most repeated word pairs in negative reviews</p>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      {!error && items.length === 0 && (
        <p className="mt-4 text-sm text-gray-500">Not enough negative reviews to find patterns.</p>
      )}
      <ul className="mt-4 space-y-3">
        {items.map((i) => (
          <li key={i.phrase}>
            <div className="flex justify-between text-sm">
              <span className="text-gray-200">{i.phrase}</span>
              <span className="text-gray-400">{i.count}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-gray-800">
              <div
                className="h-1.5 rounded-full bg-red-500"
                style={{ width: `${(i.count / max) * 100}%` }}
              ></div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}