import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { API } from "../config";

export default function ThemeChart({ summary }) {
  const [themes, setThemes] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    fetch(`${API}/themes`)
      .then((r) => r.json())
      .then((d) => setThemes(d.themes))
      .catch(() => setError("Could not load themes"));
  }, [summary]);

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="font-semibold text-gray-50">Themes mentioned</h3>
      <p className="text-sm text-gray-400">Reviews mentioning each topic, split by sentiment</p>
      {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
      <div className="h-56 mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={themes} layout="vertical" margin={{ left: 10, right: 10 }}>
            <XAxis type="number" stroke="#6b7280" fontSize={12} />
            <YAxis
              type="category"
              dataKey="theme"
              stroke="#9ca3af"
              fontSize={12}
              width={80}
              tickFormatter={(t) => t.charAt(0).toUpperCase() + t.slice(1)}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.04)" }}
              contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 8 }}
              itemStyle={{ color: "#e5e7eb" }}
              labelStyle={{ color: "#f9fafb", textTransform: "capitalize" }}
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