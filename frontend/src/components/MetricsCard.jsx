import { useEffect, useState } from "react";
import { API } from "../config";

const CLASSES = ["negative", "neutral", "positive"];
const DOT = { positive: "bg-green-500", neutral: "bg-amber-500", negative: "bg-red-500" };

export default function MetricsCard({ summary }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    fetch(`${API}/metrics`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setError("Could not load metrics"));
  }, [summary]);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="font-semibold text-gray-50">Model performance</h3>
      <p className="text-sm text-gray-400">Predictions compared with the star ratings in your file</p>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      {data && !data.available && (
        <p className="mt-4 text-sm text-gray-500">
          Add a Score column (1 to 5 stars) to your CSV to see accuracy, precision and recall.
        </p>
      )}

      {data && data.available && (
        <>
          <p className="mt-4 text-3xl font-semibold text-gray-50">
            {Math.round(data.accuracy * 100)}%
            <span className="text-sm font-normal text-gray-400 ml-2">accuracy</span>
          </p>
          <table className="mt-4 w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-gray-800">
                <th className="py-2 font-normal">Class</th>
                <th className="py-2 font-normal">Precision</th>
                <th className="py-2 font-normal">Recall</th>
                <th className="py-2 font-normal">F1</th>
              </tr>
            </thead>
            <tbody>
              {CLASSES.map((c) => {
                const r = data.report[c];
                if (!r) return null;
                return (
                  <tr key={c} className="border-b border-gray-800/60 text-gray-300">
                    <td className="py-2 capitalize">
                      <span className={`inline-block h-2 w-2 rounded-full mr-2 ${DOT[c]}`}></span>
                      {c}
                    </td>
                    <td>{r.precision.toFixed(2)}</td>
                    <td>{r.recall.toFixed(2)}</td>
                    <td>{r["f1-score"].toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}