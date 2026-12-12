import { useEffect, useState } from "react";
import { API } from "../config";

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function ConfusionMatrix({ summary }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    fetch(`${API}/metrics`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setError("Could not load the confusion matrix"));
  }, [summary]);

  if (data && !data.available) return null;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="font-semibold text-gray-50">Confusion matrix</h3>
      <p className="text-sm text-gray-400">
        Each row is the true class (from star ratings). Each column is what the model predicted.
      </p>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

      {data && (
        <div
          className="mt-5 grid gap-2 text-sm"
          style={{ gridTemplateColumns: "90px repeat(3, minmax(0, 1fr))" }}
        >
          <div></div>
          {data.labels.map((l) => (
            <div key={l} className="text-center text-gray-400">
              Predicted
              <br />
              <span className="text-gray-200">{cap(l)}</span>
            </div>
          ))}

          {data.matrix.map((row, i) => {
            const total = row.reduce((a, b) => a + b, 0);
            return [
              <div key={`label-${i}`} className="flex flex-col justify-center text-gray-400">
                Actual
                <span className="text-gray-200">{cap(data.labels[i])}</span>
              </div>,
              ...row.map((count, j) => {
                const share = total ? count / total : 0;
                const correct = i === j;
                const background = correct
                  ? `rgba(34, 197, 94, ${0.12 + share * 0.6})`
                  : `rgba(239, 68, 68, ${share * 0.8})`;
                return (
                  <div
                    key={`cell-${i}-${j}`}
                    className="rounded-lg border border-gray-800 py-4 text-center"
                    style={{ background }}
                  >
                    <div className="text-xl font-semibold text-gray-50">{count}</div>
                    <div className="text-xs text-gray-300">{Math.round(share * 100)}% of row</div>
                  </div>
                );
              }),
            ];
          })}
        </div>
      )}

      <p className="mt-4 text-xs text-gray-500">
        Green cells on the diagonal are correct predictions. Red cells are mistakes, and darker
        means a larger share of that true class.
      </p>
    </div>
  );
}