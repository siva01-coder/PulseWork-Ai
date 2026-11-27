
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  BriefcaseBusiness,
  CalendarDays,
  Users,
  GraduationCap,
} from "lucide-react";

const menuItems = [
  { title: "Overview", path: "/", icon: LayoutDashboard },
  { title: "My Tasks", path: "/tasks", icon: ClipboardList },
  { title: "Internship", path: "/internship", icon: BriefcaseBusiness },
  { title: "Calendar", path: "/calendar", icon: CalendarDays },
  { title: "Team", path: "/team", icon: Users },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <button
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-slate-200 bg-white p-5 transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-2 text-white">
            <GraduationCap size={25} />
          </div>

          <div>
            <h1 className="text-lg font-bold">InternTrack</h1>
            <p className="text-xs text-slate-400">Intern workspace</p>
          </div>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    isActive
                      ? "bg-indigo-50 font-semibold text-indigo-700"
                      : "text-slate-500 hover:bg-slate-50"
                  }`
                }
              >
                <Icon size={19} />
                {item.title}
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-auto rounded-xl bg-slate-50 p-4">
          <p className="text-sm font-semibold">Internship period</p>
          <p className="mt-1 text-xs text-slate-500">
            Nov 2026 – Jan 2027
          </p>

          <div className="mt-3 h-2 rounded-full bg-slate-200">
            <div className="h-2 w-[60%] rounded-full bg-indigo-600" />
          </div>

          <p className="mt-2 text-xs text-slate-400">
            Week 4 of 12
          </p>
        </div>
      </aside>
    </>
  );
}
