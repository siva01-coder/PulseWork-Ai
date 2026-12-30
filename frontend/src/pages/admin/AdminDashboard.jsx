import { useEffect, useMemo } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  CheckCircle2,
  ClipboardList,
  Clock3,
  ListTodo,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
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
import { useAuth } from "@/hooks/useAuth";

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
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const {
    tasks = [],
    users = [],
    loading = false,
    fetchAdminData,
    openCopilot,
  } = useOutletContext() || {};

  useEffect(() => {
    document.title = "Admin Overview — InternTrack";
  }, []);

  const students = useMemo(
    () => users.filter((account) => account.role !== "Admin"),
    [users]
  );

  const metrics = useMemo(() => {
    const totalStudents = students.length;
    const activeStudents = students.filter((s) => s.isActive !== false).length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === "Completed").length;
    const pendingTasks = tasks.filter((t) => t.status !== "Completed").length;
    const completionRate = totalTasks
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0;

    return {
      totalStudents,
      activeStudents,
      totalTasks,
      completedTasks,
      pendingTasks,
      completionRate,
    };
  }, [students, tasks]);

  const studentPerformance = useMemo(() => {
    return students
      .map((student) => {
        const studentTasks = tasks.filter(
          (task) => (task.assignedTo?._id || task.assignedTo) === student._id
        );
        const completed = studentTasks.filter(
          (t) => t.status === "Completed"
        ).length;
        const pending = studentTasks.length - completed;
        const rate = studentTasks.length
          ? Math.round((completed / studentTasks.length) * 100)
          : 0;

        return {
          ...student,
          assignedCount: studentTasks.length,
          completedCount: completed,
          pendingCount: pending,
          completionRate: rate,
        };
      })
      .sort((a, b) => b.assignedCount - a.assignedCount)
      .slice(0, 6);
  }, [students, tasks]);

  const recentActivity = useMemo(() => {
    const taskEvents = tasks.map((task) => {
      const id = task._id || task.id;
      const timestamp = task.updatedAt || task.createdAt;
      let action = "Task created";
      if (task.status === "Completed") action = "Task completed";
      else if (task.status === "In Progress") action = "Moved to In Progress";

      return {
        id: `task-${id}`,
        title: task.title,
        subtitle: `${action}${
          task.assignedTo?.name ? ` · ${task.assignedTo.name}` : " · Unassigned"
        }`,
        badge: task.status || "To Do",
        variant:
          task.status === "Completed"
            ? "teal"
            : task.status === "In Progress"
              ? "brand"
              : "amber",
        timestamp,
      };
    });

    const userEvents = students.map((student) => ({
      id: `user-${student._id}`,
      title: student.name,
      subtitle: `Student account · ${student.department || "Computer Science"}`,
      badge: student.isActive === false ? "Inactive" : "Active",
      variant: student.isActive === false ? "rose" : "teal",
      timestamp: student.createdAt,
    }));

    return [...taskEvents, ...userEvents]
      .sort(
        (a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
      )
      .slice(0, 6);
  }, [tasks, students]);

  return (
    <PageTransition className="space-y-7 pb-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Console
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Operations Overview
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Cohort-wide task progress, student performance, and live activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={fetchAdminData}
            disabled={loading}
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            Refresh data
          </Button>
          <Link to="/admin/tasks">
            <Button variant="brand">
              <ClipboardList className="h-4 w-4" />
              Manage Tasks
            </Button>
          </Link>
        </div>
      </div>

      {/* Deep Navy Admin Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-mesh-navy p-6 text-white shadow-[var(--shadow-elevated)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40"
        />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="teal">Admin Access</Badge>
              <Badge variant="navy">{user?.name || "Administrator"}</Badge>
            </div>

            <h2 className="font-heading text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Cohort command center for InternTrack.
            </h2>

            <p className="mt-2.5 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              {loading
                ? "Loading students and workspace tasks..."
                : `Monitoring ${metrics.totalStudents} ${
                    metrics.totalStudents === 1 ? "student" : "students"
                  } across ${metrics.totalTasks} ${
                    metrics.totalTasks === 1 ? "task" : "tasks"
                  } with a ${metrics.completionRate}% overall completion rate.`}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to="/admin/students">
                <Button variant="brand" size="lg">
                  <Users className="h-4 w-4" />
                  Student Management
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>

              <Link to="/admin/reports">
                <Button variant="outline-light" size="lg">
                  <BarChart3 className="h-4 w-4" />
                  View Analytics
                </Button>
              </Link>

              <Button
                type="button"
                variant="ghost-light"
                size="lg"
                onClick={() => openCopilot?.()}
              >
                <Bot className="h-4 w-4" />
                AI Copilot
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-md sm:min-w-[270px]">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Overall Completion Rate</span>
              <Sparkles className="h-4 w-4 text-teal-brand" />
            </div>
            <p className="mt-2 font-heading text-3xl font-bold text-white tabular-nums">
              {loading ? "—" : `${metrics.completionRate}%`}
            </p>
            <Progress
              value={loading ? 0 : metrics.completionRate}
              trackClassName="mt-3 bg-white/15"
            />
            <p className="mt-2.5 text-xs text-slate-300">
              {metrics.completedTasks} completed · {metrics.pendingTasks} pending
            </p>
          </div>
        </div>
      </section>

      {/* 6 Core Admin KPIs */}
      <section aria-label="Admin workspace metrics">
        {loading ? (
          <SkeletonStatGrid count={6} className="xl:grid-cols-3" />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "Total Students",
                value: metrics.totalStudents,
                suffix: "",
                subtitle: "Registered Member accounts",
                icon: Users,
                accent: "bg-violet-soft text-violet-brand",
              },
              {
                title: "Active Students",
                value: metrics.activeStudents,
                suffix: "",
                subtitle: "Enabled student accounts",
                icon: UserCheck,
                accent: "bg-teal-soft text-[#0E7C59]",
              },
              {
                title: "Total Tasks",
                value: metrics.totalTasks,
                suffix: "",
                subtitle: "All workspace deliverables",
                icon: ListTodo,
                accent: "bg-sky-50 text-sky-600",
              },
              {
                title: "Completed Tasks",
                value: metrics.completedTasks,
                suffix: "",
                subtitle: "Finished tasks",
                icon: CheckCircle2,
                accent: "bg-teal-soft text-[#0E7C59]",
              },
              {
                title: "Pending Tasks",
                value: metrics.pendingTasks,
                suffix: "",
                subtitle: "To Do & In Progress",
                icon: Clock3,
                accent: "bg-amber-50 text-amber-700",
              },
              {
                title: "Overall Completion",
                value: metrics.completionRate,
                suffix: "%",
                subtitle: "Cohort task completion rate",
                icon: BarChart3,
                accent: "bg-violet-soft text-violet-brand",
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
                      <p className="mt-2 font-heading text-3xl font-bold text-navy-900">
                        <AnimatedCounter
                          value={item.value}
                          suffix={item.suffix}
                          duration={750}
                        />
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

      {/* Main Content: Student Performance + Recent Activity */}
      <div className="grid gap-6 xl:grid-cols-[1.3fr_0.95fr]">
        {/* Student Performance Overview */}
        <Card>
          <CardHeader className="border-b border-hairline">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle>Student Performance Overview</CardTitle>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Task load and completion progress per student
                </p>
              </div>
              <Link
                to="/admin/students"
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-brand hover:underline"
              >
                All students
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <SkeletonRow />
                <SkeletonRow />
                <SkeletonRow />
              </div>
            ) : studentPerformance.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No students registered yet"
                description="Add student accounts in Student Management to assign tasks and track progress."
                action={
                  <Link to="/admin/students">
                    <Button variant="brand" size="sm">
                      Open Student Management
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-hairline text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      <th className="pb-3">Student</th>
                      <th className="pb-3">Assigned</th>
                      <th className="pb-3">Completed</th>
                      <th className="pb-3">Pending</th>
                      <th className="pb-3 text-right">Completion</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {studentPerformance.map((student) => (
                      <tr key={student._id} className="group">
                        <td className="py-3.5 pr-3">
                          <p className="font-semibold text-navy-900">
                            {student.name}
                          </p>
                          <p className="text-xs text-ink-secondary">
                            {student.department || "Computer Science"}
                          </p>
                        </td>
                        <td className="py-3.5 pr-3 font-medium text-ink tabular-nums">
                          {student.assignedCount}
                        </td>
                        <td className="py-3.5 pr-3 font-medium text-[#0E7C59] tabular-nums">
                          {student.completedCount}
                        </td>
                        <td className="py-3.5 pr-3 font-medium text-amber-700 tabular-nums">
                          {student.pendingCount}
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="ml-auto flex max-w-[120px] items-center justify-end gap-2">
                            <Progress
                              value={student.completionRate}
                              className="w-16"
                            />
                            <span className="text-xs font-semibold text-navy-900 tabular-nums">
                              {student.completionRate}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="border-b border-hairline">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Activity className="h-4.5 w-4.5 text-violet-brand" />
                <CardTitle>Recent Activity</CardTitle>
              </div>
              <Link
                to="/admin/activity"
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-brand hover:underline"
              >
                Full log
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <SkeletonRow />
                <SkeletonRow />
                <SkeletonRow />
              </div>
            ) : recentActivity.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No recent activity"
                description="Task creations, status updates, and student registrations will appear here."
              />
            ) : (
              <div className="space-y-3">
                {recentActivity.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-hairline bg-canvas/55 px-4 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-navy-900">
                        {item.title}
                      </p>
                      <p className="mt-0.5 truncate text-ink-secondary">
                        {item.subtitle}
                      </p>
                      <p className="mt-1 text-[11px] text-ink-muted">
                        {formatRelativeTime(item.timestamp)}
                      </p>
                    </div>
                    <Badge variant={item.variant}>{item.badge}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}
