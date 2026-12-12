import { useEffect, useState } from "react";
import { TrendingUp, Flame, MessageCircle } from "lucide-react";
import { API } from "../config";

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function InsightCards({ summary }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    fetch(`${API}/themes`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => setError("Could not load insights"));
  }, [summary]);

  if (error) return <p className="text-sm text-red-400">{error}</p>;
  if (!data) return null;

  const themes = data.themes.filter((t) => t.total > 0);

  // Most discussed topic
  const mostMentioned = [...themes].sort((a, b) => b.total - a.total)[0];

  // Topic with the highest share of negative reviews (ignore topics with very few mentions)
  const risky = themes
    .filter((t) => t.total >= 5)
    .map((t) => ({ ...t, rate: t.negative / t.total }))
    .sort((a, b) => b.rate - a.rate)[0];

  const topComplaint = data.top_complaints[0];

  const cards = [
    {
      label: "Most discussed topic",
      icon: TrendingUp,
      iconColor: "text-indigo-400",
      value: mostMentioned ? cap(mostMentioned.theme) : "No data",
      note: mostMentioned ? `Mentioned in ${mostMentioned.total} reviews` : "No topics found",
    },
    {
      label: "Highest negative share",
      icon: Flame,
      iconColor: "text-red-400",
      value: risky ? cap(risky.theme) : "Not enough data",
      note: risky
        ? `${Math.round(risky.rate * 100)}% of reviews mentioning it are negative`
        : "Needs a topic with at least 5 mentions",
    },
    {
      label: "Top complaint phrase",
      icon: MessageCircle,
      iconColor: "text-amber-400",
      value: topComplaint ? `"${topComplaint.phrase}"` : "Not enough data",
      note: topComplaint
        ? `Appears in ${topComplaint.count} negative reviews`
        : "Needs at least 5 negative reviews",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map(({ label, icon: Icon, iconColor, value, note }) => (
        <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-sm text-gray-400">
            {label}
            <Icon size={18} className={iconColor} />
          </div>
          <p className="mt-2 text-xl font-semibold text-gray-50">{value}</p>
          <p className="mt-1 text-sm text-gray-400">{note}</p>
        </div>
      ))}
    </div>
  );
}