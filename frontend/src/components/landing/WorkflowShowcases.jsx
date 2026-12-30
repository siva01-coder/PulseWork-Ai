import { useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Code2,
  FolderKanban,
  GraduationCap,
  Image as ImageIcon,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { cn } from "cn";
import { Reveal, SectionHeading } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const categoryDemos = {
  Frontend: {
    title: "Responsive Dashboard & Sidebar Navigation",
    priority: "High",
    status: "In Progress",
    due: "Nov 30, 2026",
    summary:
      "Implement accessible navigation drawer, search shortcut, and responsive card layout across mobile and desktop breakpoints.",
  },
  Backend: {
    title: "Task CRUD & Cloudinary Upload Stream",
    priority: "High",
    status: "Completed",
    due: "Nov 28, 2026",
    summary:
      "Validate multipart FormData payloads, stream image buffers to Cloudinary, and enforce Member vs Admin access rules.",
  },
  Database: {
    title: "MongoDB Task & User Schema Validation",
    priority: "Medium",
    status: "Completed",
    due: "Nov 25, 2026",
    summary:
      "Enforce enum constraints on priority, status, and category fields with indexed assignedTo references.",
  },
  Documentation: {
    title: "REST API & Auth Contract Guide",
    priority: "Low",
    status: "To Do",
    due: "Dec 04, 2026",
    summary:
      "Document /api/users, /api/tasks, and /api/ai endpoints including payload limits and rate-limit responses.",
  },
  Testing: {
    title: "Zod Form & Route Guard Verification",
    priority: "Medium",
    status: "In Progress",
    due: "Dec 02, 2026",
    summary:
      "Verify login redirects, Admin-only Team route guards, and file type/size validation before submission.",
  },
};

const roadmapMilestones = [
  { week: "Week 1", title: "Project setup & planning", status: "Completed" },
  { week: "Week 2", title: "React fundamentals & hooks", status: "Completed" },
  { week: "Week 3", title: "Dashboard & responsive layout", status: "In Progress" },
  { week: "Week 4", title: "React Hook Form & Zod validation", status: "In Progress" },
  { week: "Week 5", title: "Express API & MongoDB integration", status: "Upcoming" },
];

const teamRoles = [
  {
    initials: "SM",
    name: "Intern Workspace",
    role: "Member Access",
    scope: "Create tasks, attach deliverables, view personal deadlines, and run AI summaries.",
    tone: "bg-violet-brand text-white",
    badge: "Member",
  },
  {
    initials: "AK",
    name: "Mentor Oversight",
    role: "Admin Access",
    scope: "Access full team roster, review all workspace tasks, and manage user accounts.",
    tone: "bg-teal-brand text-white",
    badge: "Admin",
  },
];

export default function WorkflowShowcases() {
  const [selectedCategory, setSelectedCategory] = useState("Frontend");
  const activeTask = categoryDemos[selectedCategory];

  return (
    <div id="workflow" className="divide-y divide-hairline">
      {/* 1. Task Management Showcase */}
      <section className="bg-canvas py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal direction="left">
            <SectionHeading
              eyebrow="Task Management"
              eyebrowIcon={FolderKanban}
              title="Every task, priority, and deliverable attachment in sync."
              description="Filter across all five engineering disciplines, inspect priority tiers at a glance, and attach visual proof directly to each deliverable."
            />

            <div className="mt-7 flex flex-wrap gap-2">
              {Object.keys(categoryDemos).map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "rounded-full border px-3.5 py-2 text-xs font-semibold transition-all",
                    selectedCategory === category
                      ? "border-navy-900 bg-navy-900 text-white shadow-xs"
                      : "border-hairline bg-white text-ink-secondary hover:border-violet-brand/40 hover:text-navy-900"
                  )}
                >
                  {category}
                </button>
              ))}
            </div>
          </Reveal>

          <Reveal direction="right" delay={100}>
            <div className="rounded-3xl border border-hairline bg-white p-6 shadow-[var(--shadow-elevated)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="brand">{selectedCategory}</Badge>
                  <Badge
                    variant={
                      activeTask.priority === "High"
                        ? "rose"
                        : activeTask.priority === "Medium"
                          ? "amber"
                          : "teal"
                    }
                  >
                    {activeTask.priority} Priority
                  </Badge>
                </div>
                <Badge
                  variant={
                    activeTask.status === "Completed"
                      ? "teal"
                      : activeTask.status === "In Progress"
                        ? "brand"
                        : "amber"
                  }
                >
                  {activeTask.status}
                </Badge>
              </div>

              <h3 className="mt-5 font-heading text-xl font-bold text-navy-900">
                {activeTask.title}
              </h3>
              <p className="mt-2.5 text-sm leading-6 text-ink-secondary">
                {activeTask.summary}
              </p>

              <div className="mt-6 grid gap-3 rounded-2xl border border-hairline bg-canvas/70 p-4 sm:grid-cols-2">
                <div className="flex items-center gap-2.5 text-xs text-ink-secondary">
                  <CalendarDays className="h-4 w-4 text-violet-brand" />
                  <span>
                    Due <strong className="text-navy-900">{activeTask.due}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-ink-secondary">
                  <ImageIcon className="h-4 w-4 text-teal-brand" />
                  <span>Cloudinary attachment supported</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-hairline pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-brand">
                  <Sparkles className="h-3.5 w-3.5" />
                  One-click AI Task Summary available
                </span>
                <span className="text-xs font-medium text-ink-muted">
                  Interactive preview
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 2. Internship Progress Showcase */}
      <section
        id="internship-showcase"
        className="bg-white py-20 sm:py-24"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal direction="left" className="order-2 lg:order-1">
            <div className="rounded-3xl border border-hairline bg-canvas/60 p-6 shadow-[var(--shadow-card)] sm:p-7">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-violet-brand">
                    Cohort Roadmap
                  </p>
                  <h3 className="mt-1 font-heading text-lg font-bold text-navy-900">
                    5-Week Engineering Progression
                  </h3>
                </div>
                <span className="font-heading text-2xl font-bold text-navy-900 tabular-nums">
                  40%
                </span>
              </div>

              <Progress value={40} className="mb-6" />

              <div className="space-y-3">
                {roadmapMilestones.map((milestone) => (
                  <div
                    key={milestone.week}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-hairline bg-white px-4 py-3 transition hover:border-violet-brand/30"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold",
                          milestone.status === "Completed"
                            ? "bg-teal-soft text-[#0E7C59]"
                            : milestone.status === "In Progress"
                              ? "bg-violet-soft text-violet-brand"
                              : "bg-amber-50 text-amber-700"
                        )}
                      >
                        {milestone.status === "Completed" ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : milestone.status === "In Progress" ? (
                          <Clock3 className="h-4 w-4" />
                        ) : (
                          <Code2 className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-ink-muted">
                          {milestone.week}
                        </p>
                        <p className="text-sm font-semibold text-navy-900">
                          {milestone.title}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant={
                        milestone.status === "Completed"
                          ? "teal"
                          : milestone.status === "In Progress"
                            ? "brand"
                            : "amber"
                      }
                    >
                      {milestone.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal direction="right" delay={100} className="order-1 lg:order-2">
            <SectionHeading
              eyebrow="Internship Progress"
              eyebrowIcon={GraduationCap}
              title="Visualize every milestone from kickoff to full-stack delivery."
              description="Interns see exactly where they stand across completed foundations, active development sprints, and upcoming backend integration goals."
            />
            <ul className="mt-7 space-y-3.5 text-sm text-ink-secondary">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-brand" />
                <span>
                  Clear milestone state separation across Completed, In Progress,
                  and Upcoming stages.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-brand" />
                <span>
                  Automatic roadmap completion indicator tied directly to your
                  tracked milestones.
                </span>
              </li>
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 3. Real-Time Collaboration & RBAC Showcase */}
      <section className="bg-canvas py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal direction="left">
            <SectionHeading
              eyebrow="Team & Role Clarity"
              eyebrowIcon={Users}
              title="Built for structured mentor-intern collaboration."
              description="Keep individual intern workspaces focused while giving project Admins dedicated roster visibility and cross-workspace task oversight."
            />
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-hairline bg-white p-4">
                <ShieldCheck className="h-5 w-5 text-violet-brand" />
                <p className="mt-2.5 text-sm font-semibold text-navy-900">
                  Admin-Only Team View
                </p>
                <p className="mt-1 text-xs leading-5 text-ink-secondary">
                  Protected route enforcement restricts roster management strictly
                  to Admin accounts.
                </p>
              </div>
              <div className="rounded-2xl border border-hairline bg-white p-4">
                <Users className="h-5 w-5 text-teal-brand" />
                <p className="mt-2.5 text-sm font-semibold text-navy-900">
                  Focused Member Scope
                </p>
                <p className="mt-1 text-xs leading-5 text-ink-secondary">
                  Members stay locked onto their assigned tasks, deadlines, and
                  learning milestones.
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal direction="right" delay={100}>
            <div className="space-y-4">
              {teamRoles.map((item) => (
                <div
                  key={item.role}
                  className="flex flex-col gap-4 rounded-3xl border border-hairline bg-white p-6 shadow-[var(--shadow-card)] sm:flex-row sm:items-center"
                >
                  <div
                    className={cn(
                      "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-heading text-lg font-bold",
                      item.tone
                    )}
                  >
                    {item.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-base font-bold text-navy-900">
                        {item.name}
                      </h3>
                      <Badge
                        variant={item.badge === "Admin" ? "teal" : "brand"}
                      >
                        {item.badge}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs font-medium text-ink-muted">
                      {item.role}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-ink-secondary">
                      {item.scope}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
