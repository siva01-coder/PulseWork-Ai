import { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Image as ImageIcon,
  ListTodo,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { cn } from "cn";
import {
  AnimatedCounter,
  EmptyState,
  PageTransition,
  SkeletonRow,
  SkeletonStatGrid,
} from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getMilestoneSummary } from "@/data/internshipData";
import {
  EVENTS_UPDATED_EVENT,
  MILESTONES_UPDATED_EVENT,
  loadCohortEvents,
  loadMilestones,
} from "@/data/cohortStorage";
import { useAuth } from "@/hooks/useAuth";

const CATEGORIES = [
  "Frontend",
  "Backend",
  "Database",
  "Documentation",
  "Testing",
];

const formatDate = (date) => {
  if (!date) return "No deadline";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "No deadline";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const formatRelativeTime = (date) => {
  if (!date) return "";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  const diffMs = Date.now() - parsed.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  return formatDate(date);
};

const statusBadgeVariant = (status) => {
  if (status === "Completed") return "teal";
  if (status === "In Progress") return "brand";
  return "amber";
};

const priorityBadgeVariant = (priority) => {
  if (priority === "High") return "rose";
  if (priority === "Medium") return "amber";
  return "teal";
};

export default function Dashboard() {
  const { user } = useAuth();
  const {
    tasks = [],
    loading = false,
    fetchTasks,
    searchTerm = "",
    openCopilot,
  } = useOutletContext() || {};

  const [milestones, setMilestones] = useState(() => loadMilestones());
  const [allEvents, setAllEvents] = useState(() => loadCohortEvents());

  useEffect(() => {
    document.title = "My Dashboard — InternTrack";
    const syncMilestones = () => setMilestones(loadMilestones());
    const syncEvents = () => setAllEvents(loadCohortEvents());
    window.addEventListener(MILESTONES_UPDATED_EVENT, syncMilestones);
    window.addEventListener(EVENTS_UPDATED_EVENT, syncEvents);
    window.addEventListener("storage", syncMilestones);
    window.addEventListener("storage", syncEvents);
    return () => {
      window.removeEventListener(MILESTONES_UPDATED_EVENT, syncMilestones);
      window.removeEventListener(EVENTS_UPDATED_EVENT, syncEvents);
      window.removeEventListener("storage", syncMilestones);
      window.removeEventListener("storage", syncEvents);
    };
  }, []);

  const firstName = useMemo(() => {
    const raw = user?.name?.trim();
    if (!raw) return "there";
    return raw.split(" ")[0];
  }, [user]);

  const filteredTasks = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return tasks;
    return tasks.filter(
      (task) =>
        task.title?.toLowerCase().includes(query) ||
        task.category?.toLowerCase().includes(query)
    );
  }, [tasks, searchTerm]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    const pending = tasks.filter((t) => (t.status || "To Do") === "To Do").length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const overdue = tasks.filter((task) => {
      if (!task.dueDate || task.status === "Completed") return false;
      const due = new Date(task.dueDate);
      return !Number.isNaN(due.getTime()) && due < today;
    }).length;

    return {
      total,
      completed,
      inProgress,
      pending,
      overdue,
      progress: total ? Math.round((completed / total) * 100) : 0,
    };
  }, [tasks]);

  const categoryBreakdown = useMemo(() => {
    const counts = CATEGORIES.map((category) => {
      const count = tasks.filter((task) => task.category === category).length;
      return { category, count };
    });
    const maxCount = Math.max(...counts.map((item) => item.count), 1);
    return counts.map((item) => ({
      ...item,
      widthPercent: Math.round((item.count / maxCount) * 100),
    }));
  }, [tasks]);

  const assignedTasks = useMemo(() => {
    return [...filteredTasks]
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0) -
          new Date(a.updatedAt || a.createdAt || 0)
      )
      .slice(0, 5);
  }, [filteredTasks]);

  const upcomingTasks = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    return tasks
      .filter((task) => {
        if (!task.dueDate || task.status === "Completed") return false;
        const due = new Date(task.dueDate);
        return !Number.isNaN(due.getTime()) && due >= now;
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 4);
  }, [tasks]);

  const activityFeed = useMemo(() => {
    return [...tasks]
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0) -
          new Date(a.updatedAt || a.createdAt || 0)
      )
      .slice(0, 5)
      .map((task) => {
        const id = task._id || task.id;
        const timestamp = task.updatedAt || task.createdAt;
        let actionLabel = "Assigned to you";
        if (task.status === "Completed") {
          actionLabel = "Marked completed";
        } else if (task.status === "In Progress") {
          actionLabel = "In progress";
        } else if (task.attachment?.url) {
          actionLabel = "Attachment attached";
        }

        return {
          id,
          title: task.title,
          category: task.category,
          actionLabel,
          timestamp,
        };
      });
  }, [tasks]);

  const milestoneSummary = useMemo(
    () => getMilestoneSummary(milestones),
    [milestones]
  );
  const activeMilestones = useMemo(
    () => milestones.filter((m) => m.status === "In Progress"),
    [milestones]
  );

  const cohortEvents = useMemo(() => allEvents.slice(0, 3), [allEvents]);

  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (stats.progress / 100) * ringCircumference;

  return (
    <PageTransition className="space-y-7 pb-12">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
            <Sparkles className="h-3.5 w-3.5" />
            Member Overview
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            My Dashboard
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Your assigned tasks, personal progress report, milestones, and
            schedule.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={fetchTasks}
            disabled={loading}
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            Refresh data
          </Button>
          <Link to="/tasks">
            <Button variant="brand">
              <ClipboardList className="h-4 w-4" />
              Update Task Progress
            </Button>
          </Link>
        </div>
      </div>

      {/* Deep Navy Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-mesh-navy p-6 text-white shadow-[var(--shadow-elevated)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge variant="navy">{user?.role || "Member"}</Badge>
              {user?.department && (
                <Badge variant="navy">{user.department}</Badge>
              )}
            </div>

            <h2 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome back, {firstName}.
            </h2>

            <p className="mt-2.5 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              {loading
                ? "Loading your assigned tasks and deadlines..."
                : stats.total === 0
                  ? "No tasks are currently assigned to your account."
                  : `You have ${stats.inProgress + stats.pending} open assigned ${
                      stats.inProgress + stats.pending === 1 ? "task" : "tasks"
                    } and ${stats.completed} completed${
                      stats.overdue > 0
                        ? ` — with ${stats.overdue} overdue requiring focus.`
                        : "."
                    }`}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="brand"
                size="lg"
                onClick={() => openCopilot?.()}
              >
                <Bot className="h-4 w-4" />
                Ask AI Copilot
                <ArrowUpRight className="h-4 w-4" />
              </Button>

              <Link to="/progress">
                <Button type="button" variant="outline-light" size="lg">
                  <BarChart3 className="h-4 w-4" />
                  Personal Report
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/15 bg-white/[0.06] p-4 backdrop-blur-md sm:min-w-[270px]">
            <div>
              <p className="text-xs font-medium text-slate-400">
                My Completion
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-white tabular-nums">
                {loading ? "—" : `${stats.progress}%`}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-400">
                Roadmap Stage
              </p>
              <p className="mt-1 font-heading text-2xl font-bold text-[#6EE7B7] tabular-nums">
                {milestoneSummary.progress}%
              </p>
            </div>
            <div className="col-span-2 border-t border-white/10 pt-2.5 text-xs text-slate-300">
              {milestoneSummary.completed} of {milestoneSummary.total} internship
              milestones completed
            </div>
          </div>
        </div>
      </section>

      {/* Personal Task KPIs */}
      <section aria-label="Personal task statistics">
        {loading ? (
          <SkeletonStatGrid count={4} />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Assigned Tasks",
                value: stats.total,
                subtitle: "Tasks assigned to you",
                icon: ListTodo,
                accent: "bg-violet-soft text-violet-brand",
              },
              {
                title: "Completed",
                value: stats.completed,
                subtitle: "Finished deliverables",
                icon: CheckCircle2,
                accent: "bg-teal-soft text-[#0E7C59]",
              },
              {
                title: "In Progress",
                value: stats.inProgress,
                subtitle: "Currently active work",
                icon: Clock3,
                accent: "bg-sky-50 text-sky-600",
              },
              {
                title: "Overdue",
                value: stats.overdue,
                subtitle:
                  stats.overdue > 0
                    ? "Past scheduled due date"
                    : "No overdue tasks",
                icon: AlertCircle,
                accent:
                  stats.overdue > 0
                    ? "bg-rose-50 text-rose-600"
                    : "bg-canvas text-ink-secondary",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} variant="interactive">
                  <CardContent className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-ink-secondary">
                        {item.title}
                      </p>
                      <p className="mt-2.5 font-heading text-3xl font-bold text-navy-900">
                        <AnimatedCounter value={item.value} duration={800} />
                      </p>
                      <p className="mt-1.5 text-xs text-ink-muted">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className={cn("rounded-xl p-3", item.accent)}>
                      <Icon className="h-5 w-5" />
                    </span>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Personal Progress Report Summary */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-hairline">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>Personal Progress Report</CardTitle>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Status breakdown of your assigned deliverables
                </p>
              </div>
              <Link
                to="/progress"
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-brand hover:underline"
              >
                Full report
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
              <svg
                className="h-full w-full -rotate-90"
                viewBox="0 0 112 112"
                aria-hidden="true"
              >
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="#EFF2F8"
                  strokeWidth="10"
                />
                <circle
                  cx="56"
                  cy="56"
                  r={ringRadius}
                  fill="none"
                  stroke="#7657E8"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={loading ? ringCircumference : ringOffset}
                  className="transition-[stroke-dashoffset] duration-700 ease-out"
                />
              </svg>
              <div className="absolute text-center">
                <p className="font-heading text-2xl font-bold text-navy-900 tabular-nums">
                  {loading ? "—" : `${stats.progress}%`}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                  Done
                </p>
              </div>
            </div>

            <div className="w-full flex-1 space-y-3">
              {[
                {
                  label: "Completed",
                  count: stats.completed,
                  color: "bg-teal-brand",
                },
                {
                  label: "In Progress",
                  count: stats.inProgress,
                  color: "bg-violet-brand",
                },
                {
                  label: "To Do",
                  count: stats.pending,
                  color: "bg-amber-400",
                },
              ].map((row) => {
                const pct = stats.total
                  ? Math.round((row.count / stats.total) * 100)
                  : 0;
                return (
                  <div key={row.label}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-ink">{row.label}</span>
                      <span className="font-semibold text-ink-secondary tabular-nums">
                        {loading ? "—" : `${row.count} (${pct}%)`}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-canvas-muted">
                      <div
                        className={cn(
                          "h-full rounded-full transition-[width] duration-700",
                          row.color
                        )}
                        style={{ width: `${loading ? 0 : pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-hairline">
            <div className="flex items-center justify-between gap-2">
              <div>
                <CardTitle>Assigned Tasks by Category</CardTitle>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Your engineering distribution
                </p>
              </div>
              <Badge variant="outline">{stats.total} total</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {!loading && stats.total === 0 ? (
              <EmptyState
                icon={ListTodo}
                title="No assigned tasks yet"
                description="Tasks assigned to you by an administrator will appear here."
              />
            ) : (
              <div className="space-y-3.5">
                {categoryBreakdown.map((item) => (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-navy-900">
                        {item.category}
                      </span>
                      <span className="font-semibold text-ink-secondary tabular-nums">
                        {loading ? "—" : item.count}
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-canvas-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-brand to-teal-brand transition-[width] duration-700"
                        style={{
                          width: `${
                            loading || item.count === 0
                              ? 0
                              : Math.max(item.widthPercent, 6)
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
        {/* Assigned Tasks */}
        <Card>
          <CardHeader className="border-b border-hairline">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle>Assigned Tasks</CardTitle>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  {searchTerm
                    ? `Filtered by "${searchTerm}"`
                    : "Update your status inside My Tasks"}
                </p>
              </div>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-brand hover:underline"
              >
                Open My Tasks
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              <div className="space-y-3">
                <SkeletonRow />
                <SkeletonRow />
                <SkeletonRow />
              </div>
            ) : assignedTasks.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title={
                  searchTerm
                    ? "No matching assigned tasks"
                    : "No tasks assigned yet"
                }
                description={
                  searchTerm
                    ? "Try clearing your search filter."
                    : "Once an Admin assigns tasks to you, they will appear here."
                }
              />
            ) : (
              assignedTasks.map((task) => {
                const taskId = task._id || task.id;
                return (
                  <div
                    key={taskId}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-hairline bg-canvas/55 p-4 transition hover:border-violet-brand/30 hover:bg-white sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-semibold text-navy-900">
                          {task.title}
                        </h3>
                        {task.attachment?.url && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-white px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary ring-1 ring-hairline">
                            <ImageIcon className="h-3 w-3 text-violet-brand" />
                            Image
                          </span>
                        )}
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                        <Badge variant="outline">{task.category}</Badge>
                        <Badge variant={priorityBadgeVariant(task.priority)}>
                          {task.priority || "Medium"}
                        </Badge>
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5 text-ink-muted" />
                          {formatDate(task.dueDate)}
                        </span>
                      </div>
                    </div>

                    <Badge variant={statusBadgeVariant(task.status)}>
                      {task.status || "To Do"}
                    </Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Right Column: Deadlines, Milestones, Calendar, Activity */}
        <div className="space-y-6">
          {/* Upcoming Deadlines */}
          <Card>
            <CardHeader className="border-b border-hairline">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4.5 w-4.5 text-violet-brand" />
                  <CardTitle>Upcoming Deadlines &amp; Schedule</CardTitle>
                </div>
                <Link
                  to="/calendar"
                  className="text-xs font-semibold text-violet-brand hover:underline"
                >
                  Calendar
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {loading ? (
                <div className="space-y-3">
                  <SkeletonRow />
                  <SkeletonRow />
                </div>
              ) : upcomingTasks.length === 0 ? (
                <p className="text-xs text-ink-secondary">
                  No upcoming open task due dates.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {upcomingTasks.map((task) => (
                    <div
                      key={task._id || task.id}
                      className="relative border-l-2 border-violet-brand/35 pl-4"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-1 -left-[5px] h-2 w-2 rounded-full bg-violet-brand"
                      />
                      <p className="text-xs font-semibold text-violet-brand">
                        {formatDate(task.dueDate)}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-navy-900">
                        {task.title}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-secondary">
                        {task.category} · {task.priority || "Medium"} priority
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {cohortEvents.length > 0 && (
                <div className="border-t border-hairline pt-3">
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    Cohort Events
                  </p>
                  <div className="space-y-2">
                    {cohortEvents.map((evt) => (
                      <div
                        key={evt.id}
                        className="flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2 text-xs"
                      >
                        <span className="truncate font-semibold text-navy-900">
                          {evt.title}
                        </span>
                        <Badge variant="outline">{evt.displayDate || evt.date}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Internship Milestones */}
          <Card>
            <CardHeader className="border-b border-hairline">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BriefcaseBusiness className="h-4.5 w-4.5 text-teal-brand" />
                  <CardTitle>Internship Milestones</CardTitle>
                </div>
                <Badge variant="teal">{milestoneSummary.progress}%</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <Progress value={milestoneSummary.progress} />

              <div className="space-y-2">
                {activeMilestones.map((milestone) => (
                  <div
                    key={milestone.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-hairline bg-canvas/60 px-3 py-2.5 text-xs"
                  >
                    <span className="truncate font-semibold text-navy-900">
                      {milestone.title}
                    </span>
                    <Badge variant="brand">In Progress</Badge>
                  </div>
                ))}
              </div>

              <Link
                to="/internship"
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-brand hover:underline"
              >
                View all {milestoneSummary.total} milestones
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>

          {/* Workspace Activity */}
          <Card>
            <CardHeader className="border-b border-hairline">
              <div className="flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-violet-brand" />
                <CardTitle>Workspace Activity</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="space-y-3">
                  <SkeletonRow />
                  <SkeletonRow />
                </div>
              ) : activityFeed.length === 0 ? (
                <p className="py-4 text-center text-xs text-ink-secondary">
                  Activity will appear here as tasks are assigned and updated.
                </p>
              ) : (
                <div className="space-y-3">
                  {activityFeed.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-hairline bg-canvas/50 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-navy-900">
                          {event.title}
                        </p>
                        <p className="mt-0.5 text-ink-secondary">
                          {event.actionLabel} · {event.category}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-medium text-ink-muted">
                        {formatRelativeTime(event.timestamp)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageTransition>
  );
}
