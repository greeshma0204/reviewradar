import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { API } from "../config";

export default function RatingChart({ summary }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    fetch(`${API}/ratings`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setError("Could not load ratings"));
  }, [summary]);

  if (data && !data.available) return null;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="font-semibold text-gray-50">Star rating vs model prediction</h3>
      <p className="text-sm text-gray-400">How the model labelled the reviews at each star level</p>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      <div className="h-64 mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data ? data.ratings : []} margin={{ left: -10, right: 10 }}>
            <XAxis dataKey="stars" stroke="#9ca3af" fontSize={12} />
            <YAxis stroke="#6b7280" fontSize={12} />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
              contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 8 }}
              itemStyle={{ color: "#e5e7eb" }}
              labelStyle={{ color: "#f9fafb" }}
            />
            <Bar dataKey="positive" stackId="a" fill="#22c55e" />
            <Bar dataKey="neutral" stackId="a" fill="#f59e0b" />
            <Bar dataKey="negative" stackId="a" fill="#ef4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}