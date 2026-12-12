import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { API } from "../config";

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function SentimentMixChart({ summary }) {
  const [data, setData] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    fetch(`${API}/themes`)
      .then((r) => r.json())
      .then((d) =>
        setData(
          d.themes
            .filter((t) => t.total > 0)
            .map((t) => {
              const positive = Math.round((t.positive / t.total) * 100);
              const neutral = Math.round((t.neutral / t.total) * 100);
              return { theme: cap(t.theme), positive, neutral, negative: 100 - positive - neutral };
            })
        )
      )
      .catch(() => setError("Could not load topic data"));
  }, [summary]);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="font-semibold text-gray-50">Sentiment mix by topic</h3>
      <p className="text-sm text-gray-400">
        Share of positive, neutral and negative reviews inside each topic
      </p>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      <div className="h-56 mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 10, right: 10 }}>
            <XAxis
              type="number"
              domain={[0, 100]}
              stroke="#6b7280"
              fontSize={12}
              tickFormatter={(v) => `${v}%`}
            />
            <YAxis type="category" dataKey="theme" stroke="#9ca3af" fontSize={12} width={80} />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
              formatter={(v) => `${v}%`}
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