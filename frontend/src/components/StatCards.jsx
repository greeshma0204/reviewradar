import { Database, Smile, Meh, Frown } from "lucide-react";

export default function StatCards({ summary }) {
  const total = summary.total_reviews;
  const counts = summary.sentiment_counts;
  const pct = (n) => (total ? Math.round(((n || 0) / total) * 100) : 0);

  const cards = [
    { label: "Total reviews", value: total.toLocaleString(), icon: Database, text: "text-gray-50", iconColor: "text-gray-400" },
    { label: "Positive", value: pct(counts.positive) + "%", icon: Smile, text: "text-green-400", iconColor: "text-green-500" },
    { label: "Neutral", value: pct(counts.neutral) + "%", icon: Meh, text: "text-amber-400", iconColor: "text-amber-500" },
    { label: "Negative", value: pct(counts.negative) + "%", icon: Frown, text: "text-red-400", iconColor: "text-red-500" },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, text, iconColor }) => (
        <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-sm text-gray-400">
            {label}
            <Icon size={18} className={iconColor} />
          </div>
          <p className={`mt-2 text-3xl font-semibold ${text}`}>{value}</p>
        </div>
      ))}
    </div>
  );
}