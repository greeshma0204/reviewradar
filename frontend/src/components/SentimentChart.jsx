import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = { positive: "#22c55e", neutral: "#f59e0b", negative: "#ef4444" };

export default function SentimentChart({ summary }) {
  const data = ["positive", "neutral", "negative"].map((name) => ({
    name,
    value: summary.sentiment_counts[name] || 0,
  }));

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
      <h3 className="font-semibold text-gray-50">Sentiment split</h3>
      <div className="flex items-center gap-4 mt-2">
        <div className="relative w-44 h-44">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                innerRadius="65%"
                outerRadius="100%"
                paddingAngle={2}
                stroke="none"
              >
                {data.map((d) => (
                  <Cell key={d.name} fill={COLORS[d.name]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: "#111827", border: "1px solid #374151", borderRadius: 8 }}
                itemStyle={{ color: "#e5e7eb" }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-semibold text-gray-50">{summary.total_reviews}</span>
            <span className="text-xs text-gray-400">reviews</span>
          </div>
        </div>

        <ul className="space-y-2 text-sm text-gray-400">
          {data.map((d) => (
            <li key={d.name} className="flex items-center gap-2 capitalize">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: COLORS[d.name] }}></span>
              {d.name}
              <span className="text-gray-200 font-medium">{d.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}