import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Layers,
  ListTodo,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { cn } from "cn";
import {
  AnimatedCounter,
  EmptyState,
  PageTransition,
  SkeletonCard,
  SkeletonStatGrid,
} from "@/components/common";
import { TaskCard } from "@/components/TaskCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import api from "@/services/api";

const STATUS_FILTERS = ["All", "To Do", "In Progress", "Completed"];
const PRIORITY_FILTERS = ["All", "High", "Medium", "Low"];
const CATEGORY_FILTERS = [
  "All",
  "Frontend",
  "Backend",
  "Database",
  "Documentation",
  "Testing",
];

export default function Tasks() {
  const {
    tasks = [],
    updateTaskStatus,
    searchTerm = "",
    setSearchTerm,
    loading = false,
    fetchTasks,
  } = useOutletContext() || {};

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [summaries, setSummaries] = useState({});
  const [summaryLoading, setSummaryLoading] = useState({});
  const [summaryErrors, setSummaryErrors] = useState({});
  const [statusUpdating, setStatusUpdating] = useState({});

  useEffect(() => {
    document.title = "My Assigned Tasks — InternTrack";
  }, []);

  const filteredTasks = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesSearch =
        !query ||
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.category?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || (task.status || "To Do") === statusFilter;
      const matchesPriority =
        priorityFilter === "All" ||
        (task.priority || "Medium") === priorityFilter;
      const matchesCategory =
        categoryFilter === "All" || task.category === categoryFilter;

      return (
        matchesSearch && matchesStatus && matchesPriority && matchesCategory
      );
    });
  }, [tasks, searchTerm, statusFilter, priorityFilter, categoryFilter]);

  const stats = useMemo(
    () => ({
      total: tasks.length,
      completed: tasks.filter((task) => task.status === "Completed").length,
      inProgress: tasks.filter((task) => task.status === "In Progress").length,
      pending: tasks.filter((task) => (task.status || "To Do") === "To Do")
        .length,
    }),
    [tasks]
  );

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    statusFilter !== "All" ||
    priorityFilter !== "All" ||
    categoryFilter !== "All";

  function resetFilters() {
    setSearchTerm?.("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setCategoryFilter("All");
  }

  async function generateSummary(task) {
    const taskId = task._id || task.id;
    setSummaryLoading((current) => ({ ...current, [taskId]: true }));
    setSummaryErrors((current) => ({ ...current, [taskId]: "" }));

    try {
      const response = await api.post("/api/ai/summarize-task", { taskId });
      setSummaries((current) => ({
        ...current,
        [taskId]: response.data.summary,
      }));
    } catch (error) {
      setSummaryErrors((current) => ({
        ...current,
        [taskId]:
          error.response?.data?.message || "Unable to generate summary.",
      }));
    } finally {
      setSummaryLoading((current) => ({ ...current, [taskId]: false }));
    }
  }

  async function handleStatusChange(taskId, nextStatus) {
    if (!updateTaskStatus) return;
    setStatusUpdating((current) => ({ ...current, [taskId]: true }));
    try {
      await updateTaskStatus(taskId, nextStatus);
    } finally {
      setStatusUpdating((current) => ({ ...current, [taskId]: false }));
    }
  }

  return (
    <PageTransition className="space-y-7 pb-12">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
            <Layers className="h-3.5 w-3.5" />
            Assigned Deliverables
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            My Tasks
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Track assigned tasks, update completion status, and generate AI
            summaries.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={fetchTasks}
          disabled={loading}
        >
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          Refresh tasks
        </Button>
      </section>

      {/* Statistics */}
      <section aria-label="Task summary counts">
        {loading ? (
          <SkeletonStatGrid count={4} />
        ) : (
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[
              {
                label: "Assigned Tasks",
                value: stats.total,
                icon: ListTodo,
                accent: "bg-violet-soft text-violet-brand",
              },
              {
                label: "Completed",
                value: stats.completed,
                icon: CheckCircle2,
                accent: "bg-teal-soft text-[#0E7C59]",
              },
              {
                label: "In Progress",
                value: stats.inProgress,
                icon: Clock3,
                accent: "bg-sky-50 text-sky-600",
              },
              {
                label: "To Do",
                value: stats.pending,
                icon: AlertCircle,
                accent: "bg-amber-50 text-amber-700",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.label} variant="interactive">
                  <CardContent className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-ink-secondary sm:text-sm">
                        {item.label}
                      </p>
                      <p className="mt-2 font-heading text-2xl font-bold text-navy-900 sm:text-3xl">
                        <AnimatedCounter value={item.value} duration={700} />
                      </p>
                    </div>
                    <span className={cn("rounded-xl p-2.5 sm:p-3", item.accent)}>
                      <Icon className="h-5 w-5" />
                    </span>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Filter Bar */}
      <Card>
        <CardContent className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_FILTERS.map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  statusFilter === status
                    ? "border-navy-900 bg-navy-900 text-white"
                    : "border-hairline bg-canvas text-ink-secondary hover:border-violet-brand/35 hover:text-navy-900"
                )}
              >
                {status}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:hidden">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm?.(event.target.value)}
                placeholder="Search tasks..."
                aria-label="Search tasks"
                className="h-9 w-full rounded-xl border border-hairline bg-canvas pr-8 pl-8 text-xs text-ink outline-none focus:border-violet-brand focus:bg-white"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm?.("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-ink-muted"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="h-9 rounded-xl border border-hairline bg-white px-3 text-xs font-semibold text-navy-900 outline-none focus:border-violet-brand"
            >
              {CATEGORY_FILTERS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "All" ? "All categories" : cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              className="h-9 rounded-xl border border-hairline bg-white px-3 text-xs font-semibold text-navy-900 outline-none focus:border-violet-brand"
            >
              {PRIORITY_FILTERS.map((pri) => (
                <option key={pri} value={pri}>
                  {pri === "All" ? "All priorities" : `${pri} priority`}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetFilters}
              >
                Reset
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Assigned Task Cards (Status-only progress control, NO Create/Edit/Delete) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-white px-5 py-4 shadow-xs">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="h-5 w-5 text-violet-brand" />
            <div>
              <h2 className="font-heading text-base font-bold text-navy-900">
                Assigned Task List
              </h2>
              <p className="text-xs text-ink-secondary">
                Showing {filteredTasks.length} of {tasks.length} assigned tasks
              </p>
            </div>
          </div>

          <Badge variant="brand">
            {filteredTasks.length}{" "}
            {filteredTasks.length === 1 ? "task" : "tasks"}
          </Badge>
        </div>

        {loading ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : filteredTasks.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title={
              tasks.length === 0
                ? "No tasks assigned yet"
                : "No tasks match your filters"
            }
            description={
              tasks.length === 0
                ? "Tasks assigned to you by an administrator will appear here."
                : "Adjust your search or status/category filters to view matching tasks."
            }
            action={
              hasActiveFilters && (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Clear active filters
                </Button>
              )
            }
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {filteredTasks.map((task) => {
              const taskId = task._id || task.id;
              return (
                <TaskCard
                  key={taskId}
                  mode="member"
                  task={task}
                  summary={summaries[taskId]}
                  summaryLoading={Boolean(summaryLoading[taskId])}
                  summaryError={summaryErrors[taskId] || ""}
                  statusUpdating={Boolean(statusUpdating[taskId])}
                  onGenerateSummary={generateSummary}
                  onStatusChange={handleStatusChange}
                />
              );
            })}
          </div>
        )}
      </section>
    </PageTransition>
  );
}
