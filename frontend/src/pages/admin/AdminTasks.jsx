import { useEffect, useMemo, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Layers,
  ListTodo,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { cn } from "cn";
import {
  AnimatedCounter,
  EmptyState,
  Modal,
  PageTransition,
  SkeletonCard,
  SkeletonStatGrid,
} from "@/components/common";
import { TaskCard } from "@/components/TaskCard";
import TaskForm from "@/components/TaskForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export default function AdminTasks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const studentFilter = searchParams.get("student") || "All";

  const {
    tasks = [],
    users = [],
    loading = false,
    fetchAdminData,
    addTask,
    updateTask,
    deleteTask,
    searchTerm = "",
    setSearchTerm,
  } = useOutletContext() || {};

  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [showCreateForm, setShowCreateForm] = useState(true);

  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [summaries, setSummaries] = useState({});
  const [summaryLoading, setSummaryLoading] = useState({});
  const [summaryErrors, setSummaryErrors] = useState({});
  const [statusUpdating, setStatusUpdating] = useState({});

  useEffect(() => {
    document.title = "Task Management — InternTrack";
  }, []);

  const students = useMemo(
    () => users.filter((account) => account.role !== "Admin"),
    [users]
  );

  const filteredTasks = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return tasks.filter((task) => {
      const assignedId = task.assignedTo?._id || task.assignedTo || "";

      const matchesSearch =
        !query ||
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.category?.toLowerCase().includes(query) ||
        task.assignedTo?.name?.toLowerCase().includes(query);

      const matchesStudent =
        studentFilter === "All"
          ? true
          : studentFilter === "Unassigned"
            ? !assignedId
            : assignedId === studentFilter;

      const matchesStatus =
        statusFilter === "All" || (task.status || "To Do") === statusFilter;
      const matchesPriority =
        priorityFilter === "All" ||
        (task.priority || "Medium") === priorityFilter;
      const matchesCategory =
        categoryFilter === "All" || task.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStudent &&
        matchesStatus &&
        matchesPriority &&
        matchesCategory
      );
    });
  }, [
    tasks,
    searchTerm,
    studentFilter,
    statusFilter,
    priorityFilter,
    categoryFilter,
  ]);

  const stats = useMemo(
    () => ({
      total: tasks.length,
      completed: tasks.filter((t) => t.status === "Completed").length,
      inProgress: tasks.filter((t) => t.status === "In Progress").length,
      pending: tasks.filter((t) => (t.status || "To Do") === "To Do").length,
    }),
    [tasks]
  );

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    studentFilter !== "All" ||
    statusFilter !== "All" ||
    priorityFilter !== "All" ||
    categoryFilter !== "All";

  function updateStudentFilter(nextValue) {
    const nextParams = new URLSearchParams(searchParams);
    if (nextValue === "All") {
      nextParams.delete("student");
    } else {
      nextParams.set("student", nextValue);
    }
    setSearchParams(nextParams, { replace: true });
  }

  function resetFilters() {
    setSearchTerm?.("");
    updateStudentFilter("All");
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
    setStatusUpdating((current) => ({ ...current, [taskId]: true }));
    try {
      await updateTask(taskId, { status: nextStatus });
    } finally {
      setStatusUpdating((current) => ({ ...current, [taskId]: false }));
    }
  }

  async function handleTaskUpdated(taskId, payload) {
    const res = await updateTask(taskId, payload);
    if (res?.ok) {
      setEditingTask(null);
    }
    return res;
  }

  async function confirmDelete() {
    if (!taskToDelete) return;
    const taskId = taskToDelete._id || taskToDelete.id;
    setDeleting(true);
    try {
      const ok = await deleteTask(taskId);
      if (ok) {
        setTaskToDelete(null);
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <PageTransition className="space-y-7 pb-12">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
            <Layers className="h-3.5 w-3.5" />
            Admin Task Operations
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Task Management
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Create, assign, edit, filter, and delete tasks across all students.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={fetchAdminData}
          disabled={loading}
        >
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          Refresh tasks
        </Button>
      </section>

      {/* Stats */}
      <section>
        {loading ? (
          <SkeletonStatGrid count={4} />
        ) : (
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[
              {
                label: "Total Tasks",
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

      {/* Filters */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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

            <div className="flex flex-wrap items-center gap-2">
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
                aria-label="Filter by student"
                value={studentFilter}
                onChange={(event) => updateStudentFilter(event.target.value)}
                className="h-9 rounded-xl border border-hairline bg-white px-3 text-xs font-semibold text-navy-900 outline-none focus:border-violet-brand"
              >
                <option value="All">All students</option>
                <option value="Unassigned">Unassigned</option>
                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name}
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
          </div>
        </CardContent>
      </Card>

      {/* Main Two-Column Admin Task Workspace */}
      <div className="grid items-start gap-6 xl:grid-cols-[0.95fr_1.35fr]">
        <Card>
          <CardHeader className="border-b border-hairline">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-soft text-violet-brand">
                  <Plus className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle>Create &amp; Assign Task</CardTitle>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    Assign deliverables to students with Cloudinary upload
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowCreateForm((current) => !current)}
              >
                {showCreateForm ? "Hide" : "Show"}
              </Button>
            </div>
          </CardHeader>

          {showCreateForm && (
            <CardContent>
              <TaskForm students={students} onTaskCreated={addTask} />
            </CardContent>
          )}
        </Card>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-white px-5 py-4 shadow-xs">
            <div className="flex items-center gap-2.5">
              <ClipboardList className="h-5 w-5 text-violet-brand" />
              <div>
                <h2 className="font-heading text-base font-bold text-navy-900">
                  All Workspace Tasks
                </h2>
                <p className="text-xs text-ink-secondary">
                  Showing {filteredTasks.length} of {tasks.length} tasks
                </p>
              </div>
            </div>

            <Badge variant="brand">
              {filteredTasks.length}{" "}
              {filteredTasks.length === 1 ? "task" : "tasks"}
            </Badge>
          </div>

          {loading ? (
            <div className="space-y-4">
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title={
                tasks.length === 0
                  ? "No tasks in workspace"
                  : "No tasks match your filters"
              }
              description={
                tasks.length === 0
                  ? "Create your first task and assign it to a student."
                  : "Try adjusting student, status, or priority filters."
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
            <div className="space-y-4">
              {filteredTasks.map((task) => {
                const taskId = task._id || task.id;
                return (
                  <TaskCard
                    key={taskId}
                    mode="admin"
                    task={task}
                    summary={summaries[taskId]}
                    summaryLoading={Boolean(summaryLoading[taskId])}
                    summaryError={summaryErrors[taskId] || ""}
                    statusUpdating={Boolean(statusUpdating[taskId])}
                    onGenerateSummary={generateSummary}
                    onStatusChange={handleStatusChange}
                    onEditRequest={(selected) => setEditingTask(selected)}
                    onDeleteRequest={(selected) => setTaskToDelete(selected)}
                  />
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Edit Task Modal */}
      <Modal
        open={Boolean(editingTask)}
        onOpenChange={(open) => {
          if (!open) setEditingTask(null);
        }}
        title="Edit Task Details"
        description="Update task title, description, assignment, priority, or status."
        className="sm:max-w-xl"
      >
        {editingTask && (
          <div className="max-h-[75vh] overflow-y-auto pr-1">
            <TaskForm
              key={editingTask._id || editingTask.id}
              initialTask={editingTask}
              students={students}
              onTaskUpdated={handleTaskUpdated}
              onCancel={() => setEditingTask(null)}
            />
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(taskToDelete)}
        onOpenChange={(open) => {
          if (!open && !deleting) setTaskToDelete(null);
        }}
        title="Delete task"
        description={`Permanently delete "${taskToDelete?.title || ""}"? Any attached Cloudinary image will also be removed.`}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setTaskToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={confirmDelete}
            >
              {deleting ? "Deleting..." : "Delete Task"}
            </Button>
          </>
        }
      >
        <p className="text-xs text-ink-secondary">
          This permanently removes the task record from MongoDB via DELETE
          /api/tasks/:id.
        </p>
      </Modal>
    </PageTransition>
  );
}
