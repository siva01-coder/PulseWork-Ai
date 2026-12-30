import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  Clock3,
  Download,
  TrendingUp,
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

const CATEGORIES = [
  "Frontend",
  "Backend",
  "Database",
  "Documentation",
  "Testing",
];

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadCsv(filename, headers, rows) {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function AdminReports() {
  const { tasks = [], users = [], loading = false } = useOutletContext() || {};
  const [selectedStudentId, setSelectedStudentId] = useState("all");

  useEffect(() => {
    document.title = "Reports & Analytics — InternTrack";
  }, []);

  const students = useMemo(
    () => users.filter((u) => u.role !== "Admin"),
    [users]
  );

  const summary = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    const toDo = tasks.filter((t) => (t.status || "To Do") === "To Do").length;
    const pending = total - completed;
    const completionRate = total ? Math.round((completed / total) * 100) : 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const overdue = tasks.filter((t) => {
      if (!t.dueDate || t.status === "Completed") return false;
      const due = new Date(t.dueDate);
      return !Number.isNaN(due.getTime()) && due < today;
    }).length;

    return {
      total,
      completed,
      inProgress,
      toDo,
      pending,
      overdue,
      completionRate,
    };
  }, [tasks]);

  const studentReports = useMemo(() => {
    return students.map((student) => {
      const assigned = tasks.filter(
        (task) => (task.assignedTo?._id || task.assignedTo) === student._id
      );
      const completed = assigned.filter((t) => t.status === "Completed").length;
      const inProgress = assigned.filter(
        (t) => t.status === "In Progress"
      ).length;
      const toDo = assigned.length - completed - inProgress;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const overdue = assigned.filter((t) => {
        if (!t.dueDate || t.status === "Completed") return false;
        const due = new Date(t.dueDate);
        return !Number.isNaN(due.getTime()) && due < today;
      }).length;
      const completionRate = assigned.length
        ? Math.round((completed / assigned.length) * 100)
        : 0;

      return {
        ...student,
        total: assigned.length,
        completed,
        inProgress,
        toDo,
        overdue,
        completionRate,
      };
    });
  }, [students, tasks]);

  // Real trend grouped by task creation/due month-year from live tasks
  const monthlyTrends = useMemo(() => {
    const buckets = new Map();
    for (const task of tasks) {
      const dateStr = task.dueDate || task.createdAt;
      if (!dateStr) continue;
      const parsed = new Date(dateStr);
      if (Number.isNaN(parsed.getTime())) continue;
      const key = `${parsed.getFullYear()}-${String(
        parsed.getMonth() + 1
      ).padStart(2, "0")}`;
      const label = parsed.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      });
      if (!buckets.has(key)) {
        buckets.set(key, { key, label, total: 0, completed: 0 });
      }
      const entry = buckets.get(key);
      entry.total += 1;
      if (task.status === "Completed") entry.completed += 1;
    }

    return Array.from(buckets.values())
      .sort((a, b) => a.key.localeCompare(b.key))
      .map((entry) => ({
        ...entry,
        rate: entry.total ? Math.round((entry.completed / entry.total) * 100) : 0,
      }));
  }, [tasks]);

  const categoryBreakdown = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const catTasks = tasks.filter((t) => t.category === cat);
      const done = catTasks.filter((t) => t.status === "Completed").length;
      return {
        category: cat,
        total: catTasks.length,
        completed: done,
        rate: catTasks.length ? Math.round((done / catTasks.length) * 100) : 0,
      };
    });
  }, [tasks]);

  const focusedReport = useMemo(() => {
    if (selectedStudentId === "all") return null;
    return studentReports.find((s) => s._id === selectedStudentId) || null;
  }, [studentReports, selectedStudentId]);

  function handleExportStudentCsv() {
    downloadCsv(
      "interntrack-student-reports.csv",
      [
        "Student Name",
        "Email",
        "Department",
        "Status",
        "Total Tasks",
        "Completed",
        "In Progress",
        "To Do",
        "Overdue",
        "Completion Rate (%)",
      ],
      studentReports.map((r) => [
        r.name,
        r.email,
        r.department || "Computer Science",
        r.isActive === false ? "Inactive" : "Active",
        r.total,
        r.completed,
        r.inProgress,
        r.toDo,
        r.overdue,
        r.completionRate,
      ])
    );
  }

  function handleExportTasksCsv() {
    downloadCsv(
      "interntrack-tasks-report.csv",
      [
        "Task Title",
        "Category",
        "Priority",
        "Status",
        "Due Date",
        "Assigned Student",
      ],
      tasks.map((t) => [
        t.title,
        t.category,
        t.priority || "Medium",
        t.status || "To Do",
        t.dueDate ? new Date(t.dueDate).toISOString().slice(0, 10) : "",
        t.assignedTo?.name || "Unassigned",
      ])
    );
  }

  return (
    <PageTransition className="space-y-7 pb-12">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
            <BarChart3 className="h-3.5 w-3.5" />
            Analytics &amp; Export
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Reports &amp; Analytics
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Cohort completion insights, pending workloads, trends, and CSV
            exports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            disabled={loading || studentReports.length === 0}
            onClick={handleExportStudentCsv}
          >
            <Download className="h-4 w-4" />
            Export Students CSV
          </Button>
          <Button
            type="button"
            variant="brand"
            disabled={loading || tasks.length === 0}
            onClick={handleExportTasksCsv}
          >
            <Download className="h-4 w-4" />
            Export Tasks CSV
          </Button>
        </div>
      </section>

      {/* Overall KPIs */}
      {loading ? (
        <SkeletonStatGrid count={4} />
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Overall Completion",
              value: summary.completionRate,
              suffix: "%",
              note: `${summary.completed} of ${summary.total} tasks completed`,
              icon: CheckCircle2,
              accent: "bg-teal-soft text-[#0E7C59]",
            },
            {
              label: "Pending Tasks",
              value: summary.pending,
              suffix: "",
              note: `${summary.inProgress} in progress · ${summary.toDo} to do`,
              icon: Clock3,
              accent: "bg-amber-50 text-amber-700",
            },
            {
              label: "Overdue Tasks",
              value: summary.overdue,
              suffix: "",
              note: "Incomplete past due date",
              icon: AlertCircle,
              accent: "bg-rose-50 text-rose-600",
            },
            {
              label: "Students Tracked",
              value: students.length,
              suffix: "",
              note: "Member accounts in cohort",
              icon: Users,
              accent: "bg-violet-soft text-violet-brand",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.label} variant="interactive">
                <CardContent className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-ink-secondary">
                      {item.label}
                    </p>
                    <p className="mt-2 font-heading text-3xl font-bold text-navy-900">
                      <AnimatedCounter
                        value={item.value}
                        suffix={item.suffix}
                        duration={700}
                      />
                    </p>
                    <p className="mt-1.5 text-xs text-ink-muted">{item.note}</p>
                  </div>
                  <span className={cn("rounded-xl p-3", item.accent)}>
                    <Icon className="h-5 w-5" />
                  </span>
                </CardContent>
              </Card>
            );
          })}
        </section>
      )}

      {/* Progress Trends & Category Completion */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-hairline">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4.5 w-4.5 text-violet-brand" />
              <div>
                <CardTitle>Progress Trends by Month</CardTitle>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Completion rate grouped from task schedule dates
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                <SkeletonRow />
                <SkeletonRow />
              </div>
            ) : monthlyTrends.length === 0 ? (
              <EmptyState
                icon={TrendingUp}
                title="No trend data yet"
                description="Progress trends will appear automatically as tasks with due dates are added."
              />
            ) : (
              <div className="space-y-4">
                {monthlyTrends.map((bucket) => (
                  <div key={bucket.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-navy-900">
                        {bucket.label}
                      </span>
                      <span className="text-ink-secondary tabular-nums">
                        {bucket.completed}/{bucket.total} completed ({bucket.rate}
                        %)
                      </span>
                    </div>
                    <Progress value={bucket.rate} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-hairline">
            <CardTitle>Category Completion Rate</CardTitle>
            <p className="mt-0.5 text-xs text-ink-secondary">
              Completion percentage across engineering categories
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {categoryBreakdown.map((item) => (
              <div key={item.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-navy-900">
                    {item.category}
                  </span>
                  <span className="text-ink-secondary tabular-nums">
                    {item.completed}/{item.total} ({item.rate}%)
                  </span>
                </div>
                <Progress value={item.rate} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Individual Student Reports */}
      <Card>
        <CardHeader className="border-b border-hairline">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <CardTitle>Individual Student Reports</CardTitle>
              <p className="mt-0.5 text-xs text-ink-secondary">
                Inspect an individual student or review the full cohort table
              </p>
            </div>

            <select
              aria-label="Inspect student report"
              value={selectedStudentId}
              onChange={(event) => setSelectedStudentId(event.target.value)}
              className="h-9 rounded-xl border border-hairline bg-white px-3 text-xs font-semibold text-navy-900 outline-none focus:border-violet-brand"
            >
              <option value="all">All students ({studentReports.length})</option>
              {studentReports.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {focusedReport && (
            <div className="rounded-2xl border border-violet-brand/25 bg-violet-soft/45 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-heading text-lg font-bold text-navy-900">
                    {focusedReport.name}
                  </h3>
                  <p className="text-xs text-ink-secondary">
                    {focusedReport.email} ·{" "}
                    {focusedReport.department || "Computer Science"}
                  </p>
                </div>
                <Badge variant="brand">
                  {focusedReport.completionRate}% Completion
                </Badge>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl bg-white p-3 text-xs">
                  <span className="text-ink-secondary">Assigned</span>
                  <p className="mt-1 font-heading text-xl font-bold text-navy-900">
                    {focusedReport.total}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 text-xs">
                  <span className="text-ink-secondary">Completed</span>
                  <p className="mt-1 font-heading text-xl font-bold text-[#0E7C59]">
                    {focusedReport.completed}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 text-xs">
                  <span className="text-ink-secondary">In Progress</span>
                  <p className="mt-1 font-heading text-xl font-bold text-violet-brand">
                    {focusedReport.inProgress}
                  </p>
                </div>
                <div className="rounded-xl bg-white p-3 text-xs">
                  <span className="text-ink-secondary">Overdue</span>
                  <p className="mt-1 font-heading text-xl font-bold text-rose-600">
                    {focusedReport.overdue}
                  </p>
                </div>
              </div>
            </div>
          )}

          {loading ? (
            <div className="space-y-3">
              <SkeletonRow />
              <SkeletonRow />
            </div>
          ) : studentReports.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No student reports available"
              description="Student reports appear once Member accounts exist in the workspace."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-hairline text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="pb-3">Student</th>
                    <th className="pb-3">Total</th>
                    <th className="pb-3">Completed</th>
                    <th className="pb-3">In Progress</th>
                    <th className="pb-3">To Do</th>
                    <th className="pb-3">Overdue</th>
                    <th className="pb-3 text-right">Completion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {studentReports.map((report) => (
                    <tr key={report._id}>
                      <td className="py-3.5 pr-3">
                        <p className="font-semibold text-navy-900">
                          {report.name}
                        </p>
                        <p className="text-xs text-ink-secondary">
                          {report.department || "Computer Science"}
                        </p>
                      </td>
                      <td className="py-3.5 pr-3 font-medium tabular-nums">
                        {report.total}
                      </td>
                      <td className="py-3.5 pr-3 font-medium text-[#0E7C59] tabular-nums">
                        {report.completed}
                      </td>
                      <td className="py-3.5 pr-3 font-medium text-violet-brand tabular-nums">
                        {report.inProgress}
                      </td>
                      <td className="py-3.5 pr-3 font-medium text-amber-700 tabular-nums">
                        {report.toDo}
                      </td>
                      <td className="py-3.5 pr-3 font-medium text-rose-600 tabular-nums">
                        {report.overdue}
                      </td>
                      <td className="py-3.5 text-right font-bold text-navy-900 tabular-nums">
                        {report.completionRate}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
