import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Activity,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Image as ImageIcon,
  Search,
  UserPlus,
} from "lucide-react";
import { cn } from "cn";
import {
  EmptyState,
  PageTransition,
  SkeletonRow,
} from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ACTIVITY_FILTERS = [
  "All",
  "Completed",
  "In Progress",
  "Created",
  "Attachments",
  "Accounts",
];

const formatTimestamp = (date) => {
  if (!date) return "Unknown time";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Unknown time";
  return parsed.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function AdminActivity() {
  const { tasks = [], users = [], loading = false } = useOutletContext() || {};
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");

  useEffect(() => {
    document.title = "Activity Monitoring — InternTrack";
  }, []);

  const events = useMemo(() => {
    const taskEvents = tasks.map((task) => {
      const id = task._id || task.id;
      const status = task.status || "To Do";
      const hasAttachment = Boolean(task.attachment?.url);
      let kind = "Created";
      let summary = `Task "${task.title}" is in To Do`;
      let badgeVariant = "amber";
      let icon = ClipboardList;

      if (status === "Completed") {
        kind = "Completed";
        summary = `Task "${task.title}" was marked Completed`;
        badgeVariant = "teal";
        icon = CheckCircle2;
      } else if (status === "In Progress") {
        kind = "In Progress";
        summary = `Task "${task.title}" is actively In Progress`;
        badgeVariant = "brand";
        icon = Clock3;
      } else if (hasAttachment) {
        kind = "Attachments";
        summary = `Deliverable image attached to "${task.title}"`;
        badgeVariant = "sky";
        icon = ImageIcon;
      }

      return {
        id: `task-${id}`,
        kind,
        hasAttachment,
        title: task.title,
        summary,
        actor: task.assignedTo?.name || "Unassigned",
        category: task.category,
        badge: status,
        badgeVariant,
        icon,
        timestamp: task.updatedAt || task.createdAt,
      };
    });

    const userEvents = users.map((u) => ({
      id: `user-${u._id}`,
      kind: "Accounts",
      hasAttachment: false,
      title: u.name,
      summary: `${u.role} account registered (${u.department || "Computer Science"})`,
      actor: u.email,
      category: u.role,
      badge: u.isActive === false ? "Inactive" : "Active",
      badgeVariant: u.isActive === false ? "rose" : "teal",
      icon: UserPlus,
      timestamp: u.createdAt || u.updatedAt,
    }));

    return [...taskEvents, ...userEvents].sort(
      (a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
    );
  }, [tasks, users]);

  const visibleEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((event) => {
      const matchesKind =
        filter === "All"
          ? true
          : filter === "Attachments"
            ? event.hasAttachment
            : event.kind === filter;

      const matchesQuery =
        !q ||
        event.title?.toLowerCase().includes(q) ||
        event.summary?.toLowerCase().includes(q) ||
        event.actor?.toLowerCase().includes(q);

      return matchesKind && matchesQuery;
    });
  }, [events, filter, query]);

  return (
    <PageTransition className="space-y-7 pb-12">
      <section>
        <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
          <Activity className="h-3.5 w-3.5" />
          Audit Trail
        </div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
          Activity Monitoring
        </h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Chronological workspace activity derived from task records and user
          accounts.
        </p>
      </section>

      <Card>
        <CardHeader className="border-b border-hairline">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-1.5">
              {ACTIVITY_FILTERS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setFilter(item)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                    filter === item
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-hairline bg-canvas text-ink-secondary hover:border-violet-brand/35 hover:text-navy-900"
                  )}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by task or student..."
                aria-label="Filter activity events"
                className="h-9 w-full rounded-xl border border-hairline bg-canvas pr-3 pl-9 text-xs text-ink outline-none focus:border-violet-brand focus:bg-white"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3 pt-2">
          <div className="flex items-center justify-between pb-1 text-xs text-ink-secondary">
            <CardTitle className="text-sm">
              Events ({visibleEvents.length})
            </CardTitle>
            <span>Derived from live task &amp; user timestamps</span>
          </div>

          {loading ? (
            <div className="space-y-3">
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </div>
          ) : visibleEvents.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="No matching activity"
              description="Task changes and user registrations appear here chronologically."
            />
          ) : (
            visibleEvents.map((event) => {
              const Icon = event.icon;
              return (
                <div
                  key={event.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-hairline bg-canvas/55 p-4 transition hover:border-violet-brand/25 hover:bg-white sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-violet-brand ring-1 ring-hairline">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-navy-900">
                        {event.summary}
                      </p>
                      <p className="mt-1 text-xs text-ink-secondary">
                        {event.actor} · {event.category} ·{" "}
                        {formatTimestamp(event.timestamp)}
                      </p>
                    </div>
                  </div>
                  <Badge variant={event.badgeVariant}>{event.badge}</Badge>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </PageTransition>
  );
}
