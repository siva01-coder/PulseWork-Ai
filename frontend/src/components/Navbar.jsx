
import { Menu, Search, Bell } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageTitles = {
  "/": "Overview",
  "/tasks": "My Tasks",
  "/internship": "Internship",
  "/calendar": "Calendar",
  "/team": "Team",
};

export default function Navbar({ onMenu, searchTerm, onSearch }) {
  const location = useLocation();
  const title = pageTitles[location.pathname] || "InternTrack";

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenu}
          className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={22} />
        </button>

        <div>
          <p className="text-xs text-slate-400">Workspace</p>
          <h2 className="text-sm font-semibold text-slate-800">
            {title}
          </h2>
        </div>
      </div>

      <div className="hidden w-full max-w-xs items-center sm:flex">
        <div className="relative w-full">
          <Search
            size={17}
            className="absolute left-3 top-3 text-slate-400"
          />

          <input
            value={searchTerm}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-indigo-400"
          />
        </div>
      </div>

      <button
        className="rounded-full p-2.5 hover:bg-slate-100"
        aria-label="Notifications"
      >
        <Bell size={20} className="text-slate-500" />
      </button>
    </header>
  );
}
