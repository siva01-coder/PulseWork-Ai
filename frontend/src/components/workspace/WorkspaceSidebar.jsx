import { useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, BriefcaseBusiness, LogOut, ShieldCheck, X } from "lucide-react";
import { cn } from "cn";
import { BrandLogo } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

export default function WorkspaceSidebar({
  variant = "member",
  menuItems = [],
  open,
  onClose,
  user,
  onLogout,
  roadmapSummary,
  roadmapPath = "/internship",
}) {
  const isAdminTheme = variant === "admin";

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const initials =
    user?.name
      ?.split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "U";

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-navy-950/55 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-label="Close sidebar overlay"
        />
      )}

      <aside
        aria-label={isAdminTheme ? "Admin navigation" : "Member navigation"}
        className={cn(
          "fixed top-0 left-0 z-50 flex h-screen w-68 flex-col px-4 py-5 shadow-xl transition-transform duration-300 lg:translate-x-0 lg:shadow-none",
          isAdminTheme
            ? "border-r border-white/10 bg-navy-950 text-white"
            : "border-r border-hairline bg-white text-ink",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand */}
        <div className="mb-6 flex items-center justify-between gap-2 px-1">
          <Link to={isAdminTheme ? "/admin" : "/"} onClick={onClose}>
            <BrandLogo
              tone={isAdminTheme ? "light" : "dark"}
              size="md"
              subtitle={isAdminTheme ? "Admin Console" : "Member Workspace"}
            />
          </Link>

          <button
            type="button"
            onClick={onClose}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-xl border transition lg:hidden",
              isAdminTheme
                ? "border-white/15 text-slate-300 hover:bg-white/10 hover:text-white"
                : "border-hairline text-ink-secondary hover:bg-canvas hover:text-navy-900"
            )}
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Role Strip */}
        <div
          className={cn(
            "mb-5 flex items-center justify-between rounded-xl border px-3 py-2 text-xs",
            isAdminTheme
              ? "border-white/10 bg-white/[0.04] text-slate-300"
              : "border-hairline bg-canvas text-ink-secondary"
          )}
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <ShieldCheck
              className={cn(
                "h-3.5 w-3.5",
                isAdminTheme ? "text-teal-brand" : "text-violet-brand"
              )}
            />
            {isAdminTheme ? "Administrator" : "Member Access"}
          </span>
          <Badge variant={isAdminTheme ? "teal" : "brand"}>
            {user?.role || (isAdminTheme ? "Admin" : "Member")}
          </Badge>
        </div>

        {/* Navigation */}
        <div className="px-2">
          <p
            className={cn(
              "mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em]",
              isAdminTheme ? "text-slate-500" : "text-ink-muted"
            )}
          >
            {isAdminTheme ? "Operations" : "Workspace"}
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto pr-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    "group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-200",
                    isAdminTheme
                      ? isActive
                        ? "bg-violet-brand/20 font-semibold text-white"
                        : "font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white"
                      : isActive
                        ? "bg-violet-soft font-semibold text-violet-brand"
                        : "font-medium text-ink-secondary hover:bg-canvas hover:text-navy-900"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute top-2 bottom-2 left-0 w-1 rounded-r-full",
                          isAdminTheme ? "bg-teal-brand" : "bg-violet-brand"
                        )}
                      />
                    )}
                    <Icon
                      className={cn(
                        "h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-105",
                        isAdminTheme
                          ? isActive
                            ? "text-teal-brand"
                            : "text-slate-400 group-hover:text-white"
                          : isActive
                            ? "text-violet-brand"
                            : "text-ink-muted group-hover:text-navy-900"
                      )}
                    />
                    <span className="flex-1 truncate">{item.title}</span>
                    {isActive && (
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          isAdminTheme ? "bg-teal-brand" : "bg-violet-brand"
                        )}
                      />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom area */}
        <div className="mt-4 space-y-3 pt-3">
          {roadmapSummary && (
            <Link
              to={roadmapPath}
              onClick={onClose}
              className={cn(
                "block rounded-2xl border p-4 transition",
                isAdminTheme
                  ? "border-white/10 bg-white/[0.04] hover:border-violet-brand/40 hover:bg-white/[0.07]"
                  : "border-hairline bg-canvas/75 hover:border-violet-brand/30 hover:bg-white"
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-lg",
                      isAdminTheme
                        ? "bg-violet-brand/25 text-violet-200"
                        : "bg-violet-soft text-violet-brand"
                    )}
                  >
                    <BriefcaseBusiness className="h-3.5 w-3.5" />
                  </span>
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      isAdminTheme ? "text-white" : "text-navy-900"
                    )}
                  >
                    Internship Roadmap
                  </span>
                </div>
                <Badge variant={isAdminTheme ? "navy" : "brand"}>
                  {roadmapSummary.progress}%
                </Badge>
              </div>

              <Progress
                value={roadmapSummary.progress}
                trackClassName={isAdminTheme ? "bg-white/10" : undefined}
                className="mt-3"
              />

              <div
                className={cn(
                  "mt-2.5 flex items-center justify-between text-[11px]",
                  isAdminTheme ? "text-slate-400" : "text-ink-secondary"
                )}
              >
                <span>
                  {roadmapSummary.completed} of {roadmapSummary.total}{" "}
                  milestones
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 font-semibold",
                    isAdminTheme ? "text-teal-300" : "text-violet-brand"
                  )}
                >
                  Open <ArrowUpRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          )}

          {user && (
            <div
              className={cn(
                "rounded-2xl border p-3.5",
                isAdminTheme
                  ? "border-white/10 bg-navy-900"
                  : "border-hairline bg-white shadow-xs"
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white",
                    isAdminTheme ? "bg-violet-brand" : "bg-navy-900"
                  )}
                >
                  {initials}
                </div>

                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "truncate text-sm font-semibold",
                      isAdminTheme ? "text-white" : "text-navy-900"
                    )}
                  >
                    {user.name}
                  </p>
                  <p
                    className={cn(
                      "truncate text-[11px]",
                      isAdminTheme ? "text-slate-400" : "text-ink-secondary"
                    )}
                  >
                    {user.email}
                  </p>
                </div>
              </div>

              <div
                className={cn(
                  "mt-3 flex items-center gap-2 border-t pt-3",
                  isAdminTheme ? "border-white/10" : "border-hairline"
                )}
              >
                <Link
                  to="/landing"
                  onClick={onClose}
                  className={cn(
                    "inline-flex flex-1 items-center justify-center rounded-lg border px-2.5 py-2 text-xs font-semibold transition",
                    isAdminTheme
                      ? "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white"
                      : "border-hairline bg-canvas text-ink-secondary hover:bg-canvas-muted hover:text-navy-900"
                  )}
                >
                  Overview Site
                </Link>
                <button
                  type="button"
                  onClick={onLogout}
                  className={cn(
                    "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold transition",
                    isAdminTheme
                      ? "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                      : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                  )}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            </div>
          )}

          <p
            className={cn(
              "text-center text-[10px] font-medium tracking-wider",
              isAdminTheme ? "text-slate-600" : "text-ink-muted"
            )}
          >
            INTERNTRACK © 2026
          </p>
        </div>
      </aside>
    </>
  );
}
