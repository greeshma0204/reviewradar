import { Radar, LayoutDashboard, MessageSquare, Tags, LineChart, Upload } from "lucide-react";

const NAV = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "Reviews", icon: MessageSquare },
  { label: "Themes", icon: Tags },
  { label: "Model", icon: LineChart },
];

export default function Sidebar({ onUploadClick }) {
  return (
    <aside className="hidden md:flex flex-col w-56 shrink-0 bg-[#0d1220] border-r border-gray-800 p-4">
      <div className="flex items-center gap-2 px-2 pb-6">
        <span className="h-8 w-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white">
          <Radar size={18} />
        </span>
        <span className="font-semibold text-gray-50">ReviewRadar</span>
      </div>

      <nav className="space-y-1">
        {NAV.map(({ label, icon: Icon, active }) => (
          <div
            key={label}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${
              active ? "bg-indigo-950 text-indigo-300" : "text-gray-400"
            }`}
          >
            <Icon size={17} />
            {label}
          </div>
        ))}
      </nav>

      <button
        onClick={onUploadClick}
        className="mt-8 flex flex-col items-center gap-1 border border-dashed border-gray-600 rounded-lg py-3 text-sm text-indigo-300 hover:bg-indigo-950/50 transition"
      >
        <Upload size={17} />
        Upload CSV
      </button>
    </aside>
  );
}