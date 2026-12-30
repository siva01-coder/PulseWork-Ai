import { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  CalendarDays,
  Clock3,
  Code2,
  Flag,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Users,
} from "lucide-react";
import { cn } from "cn";
import {
  AnimatedCounter,
  EmptyState,
  FormField,
  Modal,
  PageTransition,
  SelectInput,
  StatusToast,
  TextInput,
} from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  INITIAL_COHORT_EVENTS,
  formatEventBadgeDate,
  loadCohortEvents,
  saveCohortEvents,
} from "@/data/cohortStorage";

const EVENT_TYPES = ["Development", "Deadline", "Meeting"];

const typeMeta = {
  Development: { badge: "brand", icon: Code2 },
  Deadline: { badge: "amber", icon: Flag },
  Meeting: { badge: "sky", icon: Users },
};

export default function AdminCalendar() {
  const { tasks = [] } = useOutletContext() || {};
  const [events, setEvents] = useState(() => loadCohortEvents());
  const [activeTab, setActiveTab] = useState("schedule");
  const [typeFilter, setTypeFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formState, setFormState] = useState({
    title: "",
    date: "",
    type: "Development",
    note: "Internship schedule",
  });
  const [formError, setFormError] = useState("");
  const [eventToDelete, setEventToDelete] = useState(null);

  useEffect(() => {
    document.title = "Calendar Management — InternTrack";
  }, []);

  function persistEvents(nextEvents) {
    setEvents(nextEvents);
    saveCohortEvents(nextEvents);
  }

  function openCreateModal() {
    setEditingEvent(null);
    setFormError("");
    setFormState({
      title: "",
      date: new Date().toISOString().slice(0, 10),
      type: "Development",
      note: "Internship schedule",
    });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingEvent(item);
    setFormError("");
    setFormState({
      title: item.title || "",
      date: item.date || "",
      type: item.type || "Development",
      note: item.note || "Internship schedule",
    });
    setModalOpen(true);
  }

  function handleSaveEvent(event) {
    event.preventDefault();
    const title = formState.title.trim();
    if (title.length < 3) {
      setFormError("Event title must contain at least 3 characters.");
      return;
    }
    if (!formState.date) {
      setFormError("Please select an event date.");
      return;
    }

    const badgeInfo = formatEventBadgeDate(formState.date);

    if (editingEvent) {
      const updated = events.map((item) =>
        item.id === editingEvent.id
          ? {
              ...item,
              title,
              date: formState.date,
              displayDate: badgeInfo.label,
              type: formState.type,
              note: formState.note.trim() || "Internship schedule",
            }
          : item
      );
      persistEvents(updated);
    } else {
      const created = {
        id: `evt-${Date.now()}`,
        title,
        date: formState.date,
        displayDate: badgeInfo.label,
        type: formState.type,
        note: formState.note.trim() || "Internship schedule",
      };
      persistEvents([created, ...events]);
    }

    setModalOpen(false);
  }

  function confirmDeleteEvent() {
    if (!eventToDelete) return;
    persistEvents(events.filter((item) => item.id !== eventToDelete.id));
    setEventToDelete(null);
  }

  function resetToDefaults() {
    persistEvents(INITIAL_COHORT_EVENTS);
  }

  const filteredEvents = useMemo(() => {
    if (typeFilter === "All") return events;
    return events.filter((item) => item.type === typeFilter);
  }, [events, typeFilter]);

  const taskDeadlines = useMemo(() => {
    return tasks
      .filter((t) => Boolean(t.dueDate))
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [tasks]);

  return (
    <PageTransition className="space-y-7 pb-12">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
            <CalendarDays className="h-3.5 w-3.5" />
            Admin Schedule
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Calendar Management
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage cohort schedule events and inspect live task deadlines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="outline" onClick={resetToDefaults}>
            <RotateCcw className="h-4 w-4" />
            Reset defaults
          </Button>
          <Button type="button" variant="brand" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Create Event
          </Button>
        </div>
      </section>

      <StatusToast
        tone="info"
        title="Backend endpoint notice"
        message="No backend /api/events endpoint exists yet. Cohort schedule events save to browser localStorage on this device and immediately reflect in the Member Calendar view here, while Task Deadlines sync live via /api/tasks."
      />

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Development",
            value: events.filter((e) => e.type === "Development").length,
            icon: Code2,
            accent: "bg-violet-soft text-violet-brand",
          },
          {
            label: "Deadlines",
            value: events.filter((e) => e.type === "Deadline").length,
            icon: Flag,
            accent: "bg-amber-50 text-amber-700",
          },
          {
            label: "Meetings",
            value: events.filter((e) => e.type === "Meeting").length,
            icon: Users,
            accent: "bg-sky-50 text-sky-600",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} variant="interactive">
              <CardContent className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-ink-secondary">
                    {item.label}
                  </p>
                  <p className="mt-2 font-heading text-3xl font-bold text-navy-900">
                    <AnimatedCounter value={item.value} duration={650} />
                  </p>
                </div>
                <span className={cn("rounded-xl p-3", item.accent)}>
                  <Icon className="h-5 w-5" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Main Card */}
      <Card>
        <CardHeader className="border-b border-hairline">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-hairline bg-canvas p-1">
              <button
                type="button"
                onClick={() => setActiveTab("schedule")}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                  activeTab === "schedule"
                    ? "bg-white text-navy-900 shadow-xs"
                    : "text-ink-secondary hover:text-navy-900"
                )}
              >
                Cohort Events ({events.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("tasks")}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                  activeTab === "tasks"
                    ? "bg-white text-navy-900 shadow-xs"
                    : "text-ink-secondary hover:text-navy-900"
                )}
              >
                Live Task Deadlines ({taskDeadlines.length})
              </button>
            </div>

            {activeTab === "schedule" && (
              <div className="flex flex-wrap items-center gap-1.5">
                {["All", ...EVENT_TYPES].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setTypeFilter(filter)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                      typeFilter === filter
                        ? "border-navy-900 bg-navy-900 text-white"
                        : "border-hairline bg-canvas text-ink-secondary hover:border-violet-brand/35 hover:text-navy-900"
                    )}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-3.5 pt-2">
          {activeTab === "schedule" ? (
            filteredEvents.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No cohort events"
                description="Add a cohort development checkpoint, deadline, or meeting."
                action={
                  <Button variant="brand" size="sm" onClick={openCreateModal}>
                    Create Event
                  </Button>
                }
              />
            ) : (
              filteredEvents.map((event) => {
                const dateBadge = formatEventBadgeDate(
                  event.date || event.displayDate
                );
                const meta = typeMeta[event.type] || typeMeta.Development;
                const Icon = meta.icon;

                return (
                  <div
                    key={event.id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-canvas/55 p-4 transition hover:border-violet-brand/30 hover:bg-white sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-15 w-15 shrink-0 flex-col items-center justify-center rounded-2xl border border-violet-brand/20 bg-violet-soft text-center">
                        <span className="text-[10px] font-bold uppercase text-violet-brand">
                          {dateBadge.month}
                        </span>
                        <span className="font-heading text-lg font-bold text-navy-900">
                          {dateBadge.day}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <h3 className="font-heading text-base font-bold text-navy-900">
                          {event.title}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-secondary">
                          <Clock3 className="h-3.5 w-3.5 text-ink-muted" />
                          <span>{event.note || "Internship schedule"}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge variant={meta.badge}>
                        <Icon className="h-3.5 w-3.5" />
                        {event.type}
                      </Badge>

                      <button
                        type="button"
                        onClick={() => openEditModal(event)}
                        aria-label={`Edit event ${event.title}`}
                        className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-hairline bg-white text-ink-secondary transition hover:border-violet-brand/40 hover:text-violet-brand"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setEventToDelete(event)}
                        aria-label={`Delete event ${event.title}`}
                        className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-hairline bg-white text-ink-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )
          ) : taskDeadlines.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No task deadlines scheduled"
              description="Create tasks in Task Management with due dates to populate this list."
              action={
                <Link to="/admin/tasks">
                  <Button variant="brand" size="sm">
                    Open Task Management
                  </Button>
                </Link>
              }
            />
          ) : (
            taskDeadlines.map((task) => {
              const badge = formatEventBadgeDate(task.dueDate);
              return (
                <div
                  key={task._id || task.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-canvas/55 p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-15 w-15 shrink-0 flex-col items-center justify-center rounded-2xl border border-hairline bg-white text-center">
                      <span className="text-[10px] font-bold uppercase text-violet-brand">
                        {badge.month}
                      </span>
                      <span className="font-heading text-lg font-bold text-navy-900">
                        {badge.day}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-heading text-base font-bold text-navy-900">
                        {task.title}
                      </h3>
                      <p className="mt-1 text-xs text-ink-secondary">
                        {task.category} · Assigned to{" "}
                        {task.assignedTo?.name || "Unassigned"}
                      </p>
                    </div>
                  </div>

                  <Badge
                    variant={
                      task.status === "Completed"
                        ? "teal"
                        : task.status === "In Progress"
                          ? "brand"
                          : "amber"
                    }
                  >
                    {task.status || "To Do"}
                  </Badge>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingEvent ? "Edit Cohort Event" : "Create Cohort Event"}
        description="Updates are immediately visible on the Calendar page in this browser."
      >
        <form onSubmit={handleSaveEvent} className="space-y-4">
          {formError && (
            <StatusToast
              tone="error"
              message={formError}
              onDismiss={() => setFormError("")}
            />
          )}

          <FormField label="Event title" htmlFor="evt-title" required>
            <TextInput
              id="evt-title"
              value={formState.title}
              onChange={(e) =>
                setFormState((s) => ({ ...s, title: e.target.value }))
              }
              placeholder="e.g. Sprint Demo & Review"
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Date" htmlFor="evt-date" required>
              <TextInput
                id="evt-date"
                type="date"
                value={formState.date}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, date: e.target.value }))
                }
              />
            </FormField>

            <FormField label="Category" htmlFor="evt-type" required>
              <SelectInput
                id="evt-type"
                value={formState.type}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, type: e.target.value }))
                }
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </SelectInput>
            </FormField>
          </div>

          <FormField label="Schedule note" htmlFor="evt-note">
            <TextInput
              id="evt-note"
              value={formState.note}
              onChange={(e) =>
                setFormState((s) => ({ ...s, note: e.target.value }))
              }
              placeholder="Internship schedule"
            />
          </FormField>

          <div className="flex justify-end gap-2 border-t border-hairline pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="brand">
              {editingEvent ? "Save Changes" : "Create Event"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal
        open={Boolean(eventToDelete)}
        onOpenChange={(open) => {
          if (!open) setEventToDelete(null);
        }}
        title="Delete event"
        description={`Remove "${eventToDelete?.title || ""}" from the cohort schedule?`}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEventToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={confirmDeleteEvent}
            >
              Delete Event
            </Button>
          </>
        }
      >
        <p className="text-xs text-ink-secondary">
          You can restore the original cohort events anytime with Reset defaults.
        </p>
      </Modal>
    </PageTransition>
  );
}
