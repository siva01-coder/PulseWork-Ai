import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleDashed,
  Clock3,
  Copy,
  Image as ImageIcon,
  LoaderCircle,
  Pencil,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const STATUS_STEPS = ["To Do", "In Progress", "Completed"];

const statusVariantMap = {
  Completed: "teal",
  "In Progress": "brand",
  "To Do": "amber",
};

const priorityVariantMap = {
  High: "rose",
  Medium: "amber",
  Low: "teal",
};

const formatDate = (date) => {
  if (!date) return "Not set";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Not set";

  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export function TaskCard({
  task,
  mode = "member",
  summary,
  summaryLoading = false,
  summaryError = "",
  statusUpdating = false,
  onGenerateSummary,
  onStatusChange,
  onEditRequest,
  onDeleteRequest,
}) {
  const [copied, setCopied] = useState(false);
  const taskId = task._id || task.id;
  const currentStatus = task.status || "To Do";
  const currentPriority = task.priority || "Medium";
  const isAdminMode = mode === "admin";

  const isOverdue = (() => {
    if (!task.dueDate || currentStatus === "Completed") return false;
    const due = new Date(task.dueDate);
    if (Number.isNaN(due.getTime())) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
  })();

  const nextStepStatus =
    currentStatus === "To Do"
      ? "In Progress"
      : currentStatus === "In Progress"
        ? "Completed"
        : null;

  async function handleCopySummary() {
    if (!summary || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked by browser permissions
    }
  }

  return (
    <Card variant="interactive">
      <CardContent className="space-y-4">
        {/* Top Row: Badges + Admin Controls */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{task.category || "General"}</Badge>
            <Badge variant={priorityVariantMap[currentPriority] || "amber"}>
              {currentPriority} Priority
            </Badge>
            {isOverdue && <Badge variant="rose">Overdue</Badge>}
          </div>

          <div className="flex items-center gap-2">
            <Badge variant={statusVariantMap[currentStatus] || "amber"}>
              {currentStatus}
            </Badge>

            {isAdminMode && onStatusChange && (
              <select
                aria-label={`Change status for ${task.title}`}
                value={currentStatus}
                disabled={statusUpdating}
                onChange={(event) => onStatusChange(taskId, event.target.value)}
                className="h-7.5 cursor-pointer rounded-lg border border-hairline bg-canvas px-2 text-xs font-semibold text-navy-900 outline-none transition hover:border-violet-brand/40 focus:border-violet-brand disabled:opacity-50"
              >
                {STATUS_STEPS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            )}

            {isAdminMode && onEditRequest && (
              <button
                type="button"
                onClick={() => onEditRequest(task)}
                aria-label={`Edit task ${task.title}`}
                title="Edit task"
                className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-lg border border-hairline text-ink-secondary transition hover:border-violet-brand/40 hover:bg-violet-soft hover:text-violet-brand"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}

            {isAdminMode && onDeleteRequest && (
              <button
                type="button"
                onClick={() => onDeleteRequest(task)}
                aria-label={`Delete task ${task.title}`}
                title="Delete task"
                className="inline-flex h-7.5 w-7.5 items-center justify-center rounded-lg border border-hairline text-ink-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="font-heading text-base font-bold break-words text-navy-900 sm:text-lg">
            {task.title}
          </h3>
          <p className="mt-1.5 text-sm leading-6 text-ink-secondary">
            {task.description}
          </p>
        </div>

        {/* Metadata bar */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-violet-brand" />
            Due:{" "}
            <strong className="text-navy-900">{formatDate(task.dueDate)}</strong>
          </span>

          <span className="inline-flex items-center gap-1.5">
            <UserRound className="h-3.5 w-3.5 text-teal-brand" />
            Assigned:{" "}
            <strong className="text-navy-900">
              {task.assignedTo?.name || "Unassigned"}
            </strong>
          </span>
        </div>

        {/* Dedicated Member Progress Control (Status-only: To Do -> In Progress -> Completed) */}
        {!isAdminMode && onStatusChange && (
          <div className="rounded-2xl border border-hairline bg-canvas/70 p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-navy-900">
                Task Progress Control
              </span>
              {nextStepStatus && (
                <button
                  type="button"
                  disabled={statusUpdating}
                  onClick={() => onStatusChange(taskId, nextStepStatus)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-brand px-3 py-1 text-xs font-semibold text-white transition hover:bg-violet-brand-hover disabled:opacity-50"
                >
                  {statusUpdating ? (
                    <LoaderCircle className="h-3 w-3 animate-spin" />
                  ) : (
                    <ArrowRight className="h-3 w-3" />
                  )}
                  Move to {nextStepStatus}
                </button>
              )}
            </div>

            <div
              role="group"
              aria-label={`Progress stages for ${task.title}`}
              className="grid grid-cols-3 gap-1.5 rounded-xl border border-hairline bg-white p-1"
            >
              {STATUS_STEPS.map((step) => {
                const active = currentStatus === step;
                const Icon =
                  step === "Completed"
                    ? CheckCircle2
                    : step === "In Progress"
                      ? Clock3
                      : CircleDashed;
                return (
                  <button
                    key={step}
                    type="button"
                    disabled={statusUpdating || active}
                    onClick={() => onStatusChange(taskId, step)}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition",
                      active
                        ? step === "Completed"
                          ? "bg-teal-soft text-[#0E7C59] ring-1 ring-teal-brand/30"
                          : step === "In Progress"
                            ? "bg-violet-soft text-violet-brand ring-1 ring-violet-brand/30"
                            : "bg-amber-50 text-amber-800 ring-1 ring-amber-300"
                        : "text-ink-secondary hover:bg-canvas hover:text-navy-900 disabled:cursor-default"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{step}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Cloudinary Attachment */}
        {task.attachment?.url && (
          <div className="overflow-hidden rounded-2xl border border-hairline bg-canvas/70">
            <div className="flex items-center justify-between border-b border-hairline bg-white px-3.5 py-2 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <ImageIcon className="h-3.5 w-3.5 text-violet-brand" />
                Task attachment
              </span>

              <a
                href={task.attachment.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-violet-brand hover:underline"
              >
                View full image
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <img
              src={task.attachment.url}
              alt={`Attachment for ${task.title}`}
              loading="lazy"
              className="max-h-60 w-full object-contain p-2"
            />
          </div>
        )}

        {/* AI Summary Action & Output */}
        <div className="border-t border-hairline pt-4">
          <button
            type="button"
            disabled={summaryLoading}
            onClick={() => onGenerateSummary?.(task)}
            className="inline-flex items-center gap-2 rounded-xl border border-violet-brand/25 bg-violet-soft px-3.5 py-2 text-xs font-semibold text-violet-brand transition hover:border-violet-brand/45 hover:bg-violet-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-55"
          >
            {summaryLoading ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {summaryLoading
              ? "Generating AI summary..."
              : summary
                ? "Regenerate AI summary"
                : "Generate AI summary"}
          </button>

          {summaryError && (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {summaryError}
            </div>
          )}

          {summary && (
            <div className="mt-3 rounded-2xl border border-violet-brand/20 bg-violet-soft/55 p-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-brand">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Task Summary
                </div>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1 rounded-lg border border-violet-brand/20 bg-white px-2.5 py-1 text-[11px] font-semibold text-violet-brand transition hover:bg-violet-soft"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <p className="text-sm leading-6 whitespace-pre-wrap text-ink">
                {summary}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
