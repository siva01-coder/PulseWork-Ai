import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Bell,
  Bot,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Menu,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";

export default function WorkspaceNavbar({
  variant = "member",
  pageMetaMap = {},
  tasksRoute = "/tasks",
  onMenu,
  searchTerm,
  onSearch,
  tasks = [],
  loading = false,
  onOpenCopilot,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const searchRef = useRef(null);
  const searchBoxRef = useRef(null);
  const bellWrapperRef = useRef(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const isAdminTheme = variant === "admin";
  const meta = pageMetaMap[location.pathname] || {
    title: isAdminTheme ? "Admin Console" : "InternTrack",
    subtitle: isAdminTheme ? "Administration" : "Member Workspace",
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== "/") return;
      const target = event.target;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;
      if (isEditable) return;

      event.preventDefault();
      searchRef.current?.focus();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClick = (event) => {
      if (
        bellWrapperRef.current &&
        !bellWrapperRef.current.contains(event.target)
      ) {
        setNotifOpen(false);
      }
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(event.target)
      ) {
        setSearchFocused(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setNotifOpen(false);
        setSearchFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClick);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const searchMatches = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return [];
    return tasks
      .filter(
        (task) =>
          task.title?.toLowerCase().includes(query) ||
          task.category?.toLowerCase().includes(query) ||
          task.assignedTo?.name?.toLowerCase().includes(query)
      )
      .slice(0, 5);
  }, [tasks, searchTerm]);

  const showSearchResults =
    searchFocused &&
    Boolean(searchTerm.trim()) &&
    location.pathname !== tasksRoute;

  const alerts = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const overdue = [];
    const dueSoon = [];

    for (const task of tasks) {
      if (!task.dueDate || task.status === "Completed") continue;
      const due = new Date(task.dueDate);
      if (Number.isNaN(due.getTime())) continue;

      if (due < today) {
        overdue.push({ ...task, alertType: "overdue" });
      } else if (due <= nextWeek) {
        dueSoon.push({ ...task, alertType: "upcoming" });
      }
    }

    return [...overdue, ...dueSoon].slice(0, 6);
  }, [tasks]);

  function handleSearchKeyDown(event) {
    if (
      event.key === "Enter" &&
      searchTerm.trim() &&
      location.pathname !== tasksRoute
    ) {
      setSearchFocused(false);
      navigate(tasksRoute);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between gap-3 border-b border-hairline bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      {/* Left */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-white text-ink-secondary transition hover:border-violet-brand/30 hover:bg-canvas hover:text-navy-900 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Sparkles
              className={cn(
                "h-3.5 w-3.5",
                isAdminTheme ? "text-teal-brand" : "text-violet-brand"
              )}
            />
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
              {meta.subtitle}
            </p>
          </div>
          <h2 className="truncate font-heading text-base font-bold text-navy-900 sm:text-lg">
            {meta.title}
          </h2>
        </div>
      </div>

      {/* Global Search */}
      <div
        ref={searchBoxRef}
        className="relative hidden w-full max-w-md items-center sm:flex"
      >
        <div className="group relative w-full">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted transition group-focus-within:text-violet-brand"
            aria-hidden="true"
          />
          <input
            ref={searchRef}
            value={searchTerm}
            onFocus={() => setSearchFocused(true)}
            onKeyDown={handleSearchKeyDown}
            onChange={(event) => onSearch(event.target.value)}
            placeholder={
              isAdminTheme
                ? "Search tasks, categories, or students..."
                : "Search your tasks or categories..."
            }
            aria-label="Search tasks"
            className="h-10 w-full rounded-xl border border-hairline bg-canvas/80 pr-16 pl-10 text-sm text-ink transition outline-none placeholder:text-ink-muted hover:border-navy-900/20 focus:border-violet-brand focus:bg-white focus:ring-3 focus:ring-violet-brand/15"
          />
          {searchTerm ? (
            <button
              type="button"
              onClick={() => onSearch("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted transition hover:bg-canvas-muted hover:text-navy-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md border border-hairline bg-white px-1.5 py-0.5 font-sans text-[10px] font-semibold text-ink-muted">
              /
            </kbd>
          )}
        </div>

        {showSearchResults && (
          <div className="absolute top-full right-0 left-0 mt-2 overflow-hidden rounded-2xl border border-hairline bg-white shadow-[var(--shadow-elevated)]">
            <div className="border-b border-hairline bg-canvas/70 px-3.5 py-2 text-[11px] font-semibold text-ink-secondary">
              Matching Tasks ({searchMatches.length})
            </div>

            {searchMatches.length === 0 ? (
              <p className="px-4 py-4 text-xs text-ink-secondary">
                No tasks match &ldquo;{searchTerm}&rdquo;.
              </p>
            ) : (
              <div className="divide-y divide-hairline">
                {searchMatches.map((task) => (
                  <button
                    key={task._id || task.id}
                    type="button"
                    onClick={() => {
                      setSearchFocused(false);
                      navigate(tasksRoute);
                    }}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition hover:bg-canvas"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-navy-900">
                        {task.title}
                      </p>
                      <p className="text-[11px] text-ink-secondary">
                        {task.category} · {task.status || "To Do"}
                        {task.assignedTo?.name
                          ? ` · ${task.assignedTo.name}`
                          : ""}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setSearchFocused(false);
                navigate(tasksRoute);
              }}
              className="block w-full border-t border-hairline bg-canvas/50 px-4 py-2 text-right text-xs font-semibold text-violet-brand hover:bg-canvas"
            >
              Open Task List →
            </button>
          </div>
        )}
      </div>

      {/* Right */}
      <div className="flex shrink-0 items-center gap-2">
        <div
          className={cn(
            "hidden items-center gap-2 rounded-full border px-3 py-1.5 lg:flex",
            isAdminTheme
              ? "border-navy-900/15 bg-navy-900 text-white"
              : "border-teal-brand/20 bg-teal-soft text-[#0E7C59]"
          )}
        >
          <span
            className={cn(
              "h-2 w-2 rounded-full bg-teal-brand",
              loading && "animate-pulse"
            )}
          />
          <span className="text-xs font-semibold">
            {loading ? "Syncing..." : `${tasks.length} Tasks Synced`}
          </span>
        </div>

        {onOpenCopilot && (
          <button
            type="button"
            onClick={onOpenCopilot}
            className="hidden items-center gap-1.5 rounded-xl border border-violet-brand/25 bg-violet-soft px-3 py-2 text-xs font-semibold text-violet-brand transition hover:bg-violet-brand hover:text-white md:inline-flex"
          >
            <Bot className="h-3.5 w-3.5" />
            Copilot
          </button>
        )}

        {/* Notifications Popover */}
        <div ref={bellWrapperRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-expanded={notifOpen}
            aria-label="Deadline notifications"
            className={cn(
              "relative inline-flex h-10 w-10 items-center justify-center rounded-xl border transition",
              notifOpen
                ? "border-violet-brand/40 bg-violet-soft text-violet-brand"
                : "border-hairline bg-white text-ink-secondary hover:border-violet-brand/30 hover:bg-canvas hover:text-navy-900"
            )}
          >
            <Bell className="h-4.5 w-4.5" />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-violet-brand px-1 text-[10px] font-bold text-white shadow-xs">
                {alerts.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              role="dialog"
              aria-label="Task deadline alerts"
              className="absolute right-0 mt-2.5 w-[calc(100vw-2rem)] max-w-88 overflow-hidden rounded-2xl border border-hairline bg-white shadow-[var(--shadow-elevated)] sm:w-90"
            >
              <div className="flex items-center justify-between border-b border-hairline px-4 py-3.5">
                <div>
                  <p className="text-sm font-bold text-navy-900">
                    Deadline Alerts
                  </p>
                  <p className="text-xs text-ink-secondary">
                    Derived from live task due dates
                  </p>
                </div>
                <Badge variant={alerts.length > 0 ? "brand" : "teal"}>
                  {alerts.length} {alerts.length === 1 ? "item" : "items"}
                </Badge>
              </div>

              <div className="max-h-72 divide-y divide-hairline overflow-y-auto">
                {alerts.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <CheckCircle2 className="mx-auto h-7 w-7 text-teal-brand" />
                    <p className="mt-2 text-sm font-semibold text-navy-900">
                      All clear
                    </p>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      No overdue or upcoming deadlines within 7 days.
                    </p>
                  </div>
                ) : (
                  alerts.map((task) => {
                    const id = task._id || task.id;
                    const isOverdue = task.alertType === "overdue";
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate(tasksRoute);
                        }}
                        className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-canvas"
                      >
                        <span
                          className={cn(
                            "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                            isOverdue
                              ? "bg-rose-50 text-rose-600"
                              : "bg-amber-50 text-amber-600"
                          )}
                        >
                          {isOverdue ? (
                            <AlertCircle className="h-4 w-4" />
                          ) : (
                            <Clock3 className="h-4 w-4" />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-navy-900">
                            {task.title}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink-secondary">
                            <CalendarDays className="h-3 w-3" />
                            <span>
                              {isOverdue ? "Overdue" : "Due"}{" "}
                              {new Date(task.dueDate).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "numeric",
                                  month: "short",
                                }
                              )}
                              {isAdminTheme && task.assignedTo?.name
                                ? ` · ${task.assignedTo.name}`
                                : ""}
                            </span>
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="border-t border-hairline bg-canvas/70 px-4 py-2.5 text-right">
                <Link
                  to={tasksRoute}
                  onClick={() => setNotifOpen(false)}
                  className="text-xs font-semibold text-violet-brand hover:underline"
                >
                  Open Task List →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
