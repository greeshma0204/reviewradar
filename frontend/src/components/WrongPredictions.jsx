import { useEffect, useState } from "react";
import { API, tidy } from "../config";

const BADGE = {
  positive: "bg-green-500/15 text-green-400",
  neutral: "bg-amber-500/15 text-amber-400",
  negative: "bg-red-500/15 text-red-400",
};

export default function WrongPredictions({ summary }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    fetch(`${API}/wrong?limit=10`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setError("Could not load wrong predictions"));
  }, [summary]);

  if (data && !data.available) return null;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl">
      <div className="px-5 py-4 border-b border-gray-800">
        <h3 className="font-semibold text-gray-50">Where the model was wrong</h3>
        <p className="text-sm text-gray-400">
          The star rating said one thing, the model predicted another
        </p>
      </div>
      {error && <p className="px-5 py-4 text-sm text-red-400">{error}</p>}
      <ul className="divide-y divide-gray-800 max-h-96 overflow-y-auto">
        {data &&
          data.reviews.map((r, i) => (
            <li key={i} className="px-5 py-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-gray-500">Rating says</span>
                <span className={`px-2 py-0.5 rounded-full capitalize ${BADGE[r.actual]}`}>{r.actual}</span>
                <span className="text-gray-500">Model said</span>
                <span className={`px-2 py-0.5 rounded-full capitalize ${BADGE[r.sentiment]}`}>{r.sentiment}</span>
              </div>
             <p className="text-sm text-gray-300 line-clamp-2">{tidy(r.Text)}</p>
            </li>
          ))}
      </ul>
    </div>
  );
}