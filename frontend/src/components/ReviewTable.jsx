import { useEffect, useState } from "react";
import { Search, Download } from "lucide-react";
import { API, tidy } from "../config";

const BADGE = {
  positive: "bg-green-500/15 text-green-400",
  neutral: "bg-amber-500/15 text-amber-400",
  negative: "bg-red-500/15 text-red-400",
};
const THEME_OPTIONS = ["all", "taste", "price", "packaging", "shipping", "quality"];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function buildQuery(sentiment, theme, q, limit) {
  return new URLSearchParams({ sentiment, theme, q, limit: String(limit) }).toString();
}

function toCsv(rows) {
  const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = rows.map((r) =>
    [esc(tidy(r.Text)), esc(r.sentiment), esc(r.themes.join("; "))].join(",")
  );
  return ["review,sentiment,topics", ...lines].join("\n");
}

export default function ReviewTable() {
  const [filter, setFilter] = useState("all");
  const [theme, setTheme] = useState("all");
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState("");
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");

  // wait 300 ms after typing stops before searching
  useEffect(() => {
    const t = setTimeout(() => setSearch(query), 300);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    setError("");
    fetch(`${API}/reviews?${buildQuery(filter, theme, search, 50)}`)
      .then((r) => {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) => {
        setRows(d.reviews);
        setTotal(d.total);
      })
      .catch(() => setError("Could not load reviews"));
  }, [filter, theme, search]);

  async function handleExport() {
    try {
      const res = await fetch(`${API}/reviews?${buildQuery(filter, theme, search, 10000)}`);
      const d = await res.json();
      const blob = new Blob([toCsv(d.reviews)], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "reviewradar_export.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Export failed");
    }
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-gray-800">
        <div>
          <h3 className="font-semibold text-gray-50">Review explorer</h3>
          <p className="text-sm text-gray-400">
            Showing {rows.length} of {total} matching reviews
          </p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 text-sm px-3 py-2 rounded-lg border border-gray-700 text-gray-200 hover:bg-gray-800 transition"
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 px-5 py-3 border-b border-gray-800">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search reviews, e.g. damaged or expensive"
            className="w-full bg-[#0b0f1a] border border-gray-700 rounded-lg pl-9 pr-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-indigo-400"
          />
        </div>
        <select
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          className="bg-[#0b0f1a] border border-gray-700 text-sm text-gray-200 rounded-lg px-3 py-2"
        >
          {THEME_OPTIONS.map((t) => (
            <option key={t} value={t}>
              {t === "all" ? "All topics" : cap(t)}
            </option>
          ))}
        </select>
        <div className="flex gap-1 bg-[#0b0f1a] p-1 rounded-lg">
          {["all", "positive", "neutral", "negative"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 text-sm rounded-md capitalize transition ${
                filter === f ? "bg-indigo-900 text-indigo-200" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="px-5 py-4 text-sm text-red-400">{error}</p>}
      {!error && rows.length === 0 && (
        <p className="px-5 py-6 text-sm text-gray-500">No reviews match these filters.</p>
      )}

      <ul className="divide-y divide-gray-800 max-h-[32rem] overflow-y-auto">
        {rows.map((r, i) => (
          <li key={i} className="flex gap-4 px-5 py-3">
            <span
              className={`h-fit text-xs font-medium px-2.5 py-1 rounded-full capitalize ${BADGE[r.sentiment]}`}
            >
              {r.sentiment}
            </span>
            <div className="min-w-0">
              <p className="text-sm text-gray-300 line-clamp-2">{tidy(r.Text)}</p>
              {r.themes.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {r.themes.map((t) => (
                    <span key={t} className="text-xs px-2 py-0.5 rounded bg-gray-800 text-gray-400">
                      {cap(t)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}