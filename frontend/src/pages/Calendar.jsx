import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { CalendarDays, Clock3, Code2, Flag, Users } from "lucide-react";
import { cn } from "cn";
import { AnimatedCounter, EmptyState, PageTransition } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  EVENTS_UPDATED_EVENT,
  formatEventBadgeDate,
  loadCohortEvents,
} from "@/data/cohortStorage";

const EVENT_FILTERS = ["All", "Development", "Deadline", "Meeting"];

const eventTypeMeta = {
  Development: { badge: "brand", icon: Code2 },
  Deadline: { badge: "amber", icon: Flag },
  Meeting: { badge: "sky", icon: Users },
};

export default function Calendar() {
  const { tasks = [] } = useOutletContext() || {};
  const [activeFilter, setActiveFilter] = useState("All");
  const [activeView, setActiveView] = useState("schedule");
  const [events, setEvents] = useState(() => loadCohortEvents());

  useEffect(() => {
    document.title = "Calendar — InternTrack";
    const sync = () => setEvents(loadCohortEvents());
    window.addEventListener(EVENTS_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENTS_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const counts = useMemo(
    () => ({
      development: events.filter((e) => e.type === "Development").length,
      deadline: events.filter((e) => e.type === "Deadline").length,
      meeting: events.filter((e) => e.type === "Meeting").length,
    }),
    [events]
  );

  const filteredEvents = useMemo(() => {
    if (activeFilter === "All") return events;
    return events.filter((event) => event.type === activeFilter);
  }, [events, activeFilter]);

  const taskDeadlines = useMemo(() => {
    return tasks
      .filter((task) => Boolean(task.dueDate))
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [tasks]);

  return (
    <PageTransition className="space-y-7 pb-12">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
            <CalendarDays className="h-3.5 w-3.5" />
            Schedule Overview
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Calendar
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            View cohort events and your assigned task deadlines.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-3 rounded-2xl border border-hairline bg-white px-4 py-3 shadow-xs">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-soft text-violet-brand">
            <CalendarDays className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-ink-secondary">
              Scheduled Events
            </p>
            <p className="font-heading text-lg font-bold text-navy-900">
              {events.length} Events
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Development",
            value: counts.development,
            subtitle: "Development activities",
            icon: Code2,
            accent: "bg-violet-soft text-violet-brand",
          },
          {
            label: "Deadlines",
            value: counts.deadline,
            subtitle: "Submission deadlines",
            icon: Flag,
            accent: "bg-amber-50 text-amber-700",
          },
          {
            label: "Meetings",
            value: counts.meeting,
            subtitle: "Scheduled meetings",
            icon: Users,
            accent: "bg-sky-50 text-sky-600",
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
                  <p className="mt-2.5 font-heading text-3xl font-bold text-navy-900">
                    <AnimatedCounter value={item.value} duration={700} />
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
      </section>

      <Card>
        <CardHeader className="border-b border-hairline">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-hairline bg-canvas p-1">
              <button
                type="button"
                onClick={() => setActiveView("schedule")}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                  activeView === "schedule"
                    ? "bg-white text-navy-900 shadow-xs"
                    : "text-ink-secondary hover:text-navy-900"
                )}
              >
                Cohort Schedule ({events.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveView("tasks")}
                className={cn(
                  "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition",
                  activeView === "tasks"
                    ? "bg-white text-navy-900 shadow-xs"
                    : "text-ink-secondary hover:text-navy-900"
                )}
              >
                My Task Due Dates ({taskDeadlines.length})
              </button>
            </div>

            {activeView === "schedule" && (
              <div className="flex flex-wrap items-center gap-1.5">
                {EVENT_FILTERS.map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setActiveFilter(filter)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                      activeFilter === filter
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
          {activeView === "schedule" ? (
            filteredEvents.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No cohort events"
                description="Events published by your administrator will appear here."
              />
            ) : (
              filteredEvents.map((event, index) => {
                const badge = formatEventBadgeDate(
                  event.date || event.displayDate
                );
                const meta =
                  eventTypeMeta[event.type] || eventTypeMeta.Development;
                const EventIcon = meta.icon;

                return (
                  <div
                    key={event.id || event.title}
                    className="group flex flex-col gap-4 rounded-2xl border border-hairline bg-canvas/55 p-4 transition duration-200 hover:border-violet-brand/30 hover:bg-white hover:shadow-xs sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border border-violet-brand/20 bg-violet-soft text-center">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-violet-brand">
                        {badge.month}
                      </span>
                      <span className="font-heading text-xl font-bold text-navy-900">
                        {badge.day}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-heading text-base font-bold text-navy-900 transition-colors group-hover:text-violet-brand">
                          {event.title}
                        </h3>
                        <span className="text-xs font-medium text-ink-muted">
                          #{String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-secondary">
                        <Clock3 className="h-3.5 w-3.5 text-ink-muted" />
                        <span>{event.note || "Internship schedule"}</span>
                      </div>
                    </div>

                    <Badge variant={meta.badge}>
                      <EventIcon className="h-3.5 w-3.5" />
                      {event.type}
                    </Badge>
                  </div>
                );
              })
            )
          ) : taskDeadlines.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="No assigned task due dates"
              description="Due dates for tasks assigned to you will appear here."
            />
          ) : (
            taskDeadlines.map((task) => {
              const badge = formatEventBadgeDate(task.dueDate);
              return (
                <div
                  key={task._id || task.id}
                  className="flex flex-col gap-4 rounded-2xl border border-hairline bg-canvas/55 p-4 transition hover:border-violet-brand/30 hover:bg-white sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border border-hairline bg-white text-center shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-violet-brand">
                      {badge.month}
                    </span>
                    <span className="font-heading text-xl font-bold text-navy-900">
                      {badge.day}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-heading text-base font-bold text-navy-900">
                      {task.title}
                    </h3>
                    <p className="mt-1 text-xs text-ink-secondary">
                      {task.category} · {task.priority || "Medium"} priority
                    </p>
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
    </PageTransition>
  );
}
