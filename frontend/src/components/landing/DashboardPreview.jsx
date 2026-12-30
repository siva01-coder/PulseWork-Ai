import { useState } from "react";
import {
  Bot,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ListTodo,
  Sparkles,
} from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";

const previewTabs = [
  { id: "overview", label: "Workspace Overview" },
  { id: "tasks", label: "Task Pipeline" },
  { id: "roadmap", label: "Internship Roadmap" },
];

const sampleTasks = [
  {
    title: "Implement JWT Protected Routes",
    category: "Frontend",
    priority: "High",
    status: "Completed",
    due: "Nov 28",
  },
  {
    title: "Cloudinary Attachment Upload Flow",
    category: "Backend",
    priority: "High",
    status: "In Progress",
    due: "Dec 02",
  },
  {
    title: "API Contract & Schema Documentation",
    category: "Documentation",
    priority: "Medium",
    status: "To Do",
    due: "Dec 06",
  },
];

const sampleMilestones = [
  { week: "Week 1", title: "Project setup & architecture", status: "Completed" },
  { week: "Week 2", title: "React fundamentals & hooks", status: "Completed" },
  { week: "Week 3", title: "Responsive workspace shell", status: "In Progress" },
  { week: "Week 4", title: "Form validation with Zod", status: "In Progress" },
  { week: "Week 5", title: "Express API & MongoDB sync", status: "Upcoming" },
];

export default function DashboardPreview() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="overflow-hidden rounded-3xl border border-hairline bg-white shadow-[0_32px_80px_-20px_rgba(11,18,32,0.28)]">
      {/* Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-canvas px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-teal-brand/80" />
          </div>
          <span className="hidden rounded-lg border border-hairline bg-white px-2.5 py-1 text-[11px] font-medium text-ink-secondary sm:inline-block">
            app.interntrack.workspace / interactive-preview
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Product preview views"
          className="flex flex-wrap items-center gap-1 rounded-xl border border-hairline bg-white p-1"
        >
          {previewTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                activeTab === tab.id
                  ? "bg-navy-900 text-white shadow-xs"
                  : "text-ink-secondary hover:bg-canvas hover:text-navy-900"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Preview Body */}
      <div className="bg-white p-5 sm:p-7">
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
              {[
                {
                  label: "Active Sprint Tasks",
                  value: "12",
                  note: "Across 5 categories",
                  icon: ListTodo,
                  tone: "bg-violet-soft text-violet-brand",
                },
                {
                  label: "Completed Items",
                  value: "8",
                  note: "67% completion rate",
                  icon: CheckCircle2,
                  tone: "bg-teal-soft text-[#0E7C59]",
                },
                {
                  label: "In Progress",
                  value: "3",
                  note: "Active deliverables",
                  icon: Clock3,
                  tone: "bg-sky-50 text-sky-600",
                },
                {
                  label: "Upcoming Deadlines",
                  value: "4",
                  note: "Tracked on calendar",
                  icon: CalendarDays,
                  tone: "bg-amber-50 text-amber-700",
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-hairline bg-canvas/55 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-ink-secondary">
                        {stat.label}
                      </span>
                      <span className={cn("rounded-lg p-2", stat.tone)}>
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-2.5 font-heading text-2xl font-bold text-navy-900 tabular-nums">
                      {stat.value}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {stat.note}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="grid gap-5 lg:grid-cols-[1.35fr_0.95fr]">
              <div className="rounded-2xl border border-hairline bg-canvas/40 p-4 sm:p-5">
                <div className="mb-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      Recent Task Activity
                    </p>
                    <p className="text-xs text-ink-secondary">
                      Live status, priority &amp; due dates in one view
                    </p>
                  </div>
                  <Badge variant="brand">Sample Preview</Badge>
                </div>
                <div className="space-y-2.5">
                  {sampleTasks.map((task) => (
                    <div
                      key={task.title}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-hairline bg-white px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-navy-900 sm:text-sm">
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-secondary">
                          {task.category} · {task.priority} priority · Due{" "}
                          {task.due}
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
                        {task.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-navy-900/10 bg-navy-900 p-5 text-white">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-violet-200">
                      <Bot className="h-4 w-4 text-teal-brand" />
                      InternTrack AI Copilot
                    </span>
                    <span className="rounded-full bg-teal-brand/20 px-2.5 py-0.5 text-[10px] font-semibold text-[#6EE7B7]">
                      Preview
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs leading-5">
                    <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-violet-brand px-3.5 py-2.5 text-white">
                      What should I prioritize before Friday?
                    </div>
                    <div className="rounded-2xl rounded-bl-sm border border-white/10 bg-white/5 px-3.5 py-2.5 text-slate-200">
                      Focus on{" "}
                      <span className="font-semibold text-white">
                        Cloudinary Attachment Upload Flow
                      </span>{" "}
                      first — it has High priority and feeds directly into your
                      Week 4 milestone review.
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                    Context-aware guidance
                  </span>
                  <span>Powered by Gemini</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "tasks" && (
          <div className="grid gap-4 md:grid-cols-3">
            {sampleTasks.map((task) => (
              <div
                key={task.title}
                className="flex flex-col justify-between rounded-2xl border border-hairline bg-canvas/55 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline">{task.category}</Badge>
                    <Badge
                      variant={
                        task.priority === "High" ? "rose" : "amber"
                      }
                    >
                      {task.priority}
                    </Badge>
                  </div>
                  <h3 className="mt-3.5 font-heading text-base font-semibold text-navy-900">
                    {task.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-ink-secondary">
                    Includes due date tracking, image proof upload, and one-click
                    AI summary generation.
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3 text-xs">
                  <span className="text-ink-secondary">Due {task.due}</span>
                  <Badge
                    variant={
                      task.status === "Completed"
                        ? "teal"
                        : task.status === "In Progress"
                          ? "brand"
                          : "amber"
                    }
                  >
                    {task.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "roadmap" && (
          <div className="space-y-3">
            {sampleMilestones.map((item) => (
              <div
                key={item.week}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-canvas/55 px-4 py-3.5"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-semibold text-white">
                    {item.week}
                  </span>
                  <span className="text-sm font-semibold text-navy-900">
                    {item.title}
                  </span>
                </div>
                <Badge
                  variant={
                    item.status === "Completed"
                      ? "teal"
                      : item.status === "In Progress"
                        ? "brand"
                        : "amber"
                  }
                >
                  {item.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
