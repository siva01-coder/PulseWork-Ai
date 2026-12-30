import { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  CheckCircle2,
  CircleDashed,
  Clock3,
  GraduationCap,
  Layers,
  Sparkles,
} from "lucide-react";
import { cn } from "cn";
import { AnimatedCounter, PageTransition } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getMilestoneSummary } from "@/data/internshipData";
import {
  MILESTONES_UPDATED_EVENT,
  loadMilestones,
} from "@/data/cohortStorage";

const FILTERS = ["All", "Completed", "In Progress", "Upcoming"];

const statusConfig = {
  Completed: {
    badge: "teal",
    circle: "border-teal-brand/30 bg-teal-soft text-[#0E7C59]",
    icon: CheckCircle2,
  },
  "In Progress": {
    badge: "brand",
    circle: "border-violet-brand/30 bg-violet-soft text-violet-brand",
    icon: Clock3,
  },
  Upcoming: {
    badge: "amber",
    circle: "border-amber-300 bg-amber-50 text-amber-700",
    icon: CircleDashed,
  },
};

export default function Internship() {
  const { tasks = [], loading = false } = useOutletContext() || {};
  const [statusFilter, setStatusFilter] = useState("All");
  const [milestones, setMilestones] = useState(() => loadMilestones());

  useEffect(() => {
    document.title = "Internship Roadmap — InternTrack";
    const sync = () => setMilestones(loadMilestones());
    window.addEventListener(MILESTONES_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(MILESTONES_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const summary = useMemo(
    () => getMilestoneSummary(milestones),
    [milestones]
  );

  const visibleMilestones = useMemo(() => {
    if (statusFilter === "All") return milestones;
    return milestones.filter((item) => item.status === statusFilter);
  }, [milestones, statusFilter]);

  const taskStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    return {
      total,
      completed,
      rate: total ? Math.round((completed / total) * 100) : 0,
    };
  }, [tasks]);

  return (
    <PageTransition className="space-y-7 pb-12">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
            <GraduationCap className="h-3.5 w-3.5" />
            Internship Journey
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Internship Roadmap
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Track cohort milestones and your personal task completion alignment.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-3 rounded-2xl border border-hairline bg-white px-4 py-3 shadow-xs">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-soft text-violet-brand">
            <BriefcaseBusiness className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-ink-secondary">
              Roadmap Completion
            </p>
            <p className="font-heading text-lg font-bold text-navy-900 tabular-nums">
              {summary.progress}%
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Completed",
            value: summary.completed,
            note: "Milestones finished",
            icon: CheckCircle2,
            accent: "bg-teal-soft text-[#0E7C59]",
          },
          {
            label: "In Progress",
            value: summary.inProgress,
            note: "Currently active weeks",
            icon: Clock3,
            accent: "bg-violet-soft text-violet-brand",
          },
          {
            label: "Upcoming",
            value: summary.upcoming,
            note: "Scheduled next",
            icon: CircleDashed,
            accent: "bg-amber-50 text-amber-700",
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

      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-mesh-navy p-6 text-white shadow-[var(--shadow-elevated)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid-navy opacity-40"
        />

        <div className="relative z-10 space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-200">
                <Sparkles className="h-3.5 w-3.5 text-teal-brand" />
                Your Learning Journey
              </span>
              <h2 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl">
                Consistent execution across every milestone.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">
                {summary.completed} of {summary.total} roadmap milestones are
                completed, with {summary.inProgress} actively in progress and{" "}
                {summary.upcoming} upcoming.
              </p>
            </div>

            <div className="sm:text-right">
              <p className="font-heading text-4xl font-bold text-white tabular-nums">
                {summary.progress}%
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Milestone completion
              </p>
            </div>
          </div>

          <div>
            <Progress
              value={summary.progress}
              trackClassName="h-3 bg-white/15"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span>
                {summary.completed} of {summary.total} milestones completed
              </span>
              <span>
                {loading
                  ? "Syncing assigned tasks..."
                  : `${taskStats.completed} of ${taskStats.total} assigned tasks completed (${taskStats.rate}%)`}
              </span>
            </div>
          </div>
        </div>
      </section>

      <Card>
        <CardHeader className="border-b border-hairline">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-soft text-violet-brand">
                <Layers className="h-5 w-5" />
              </span>
              <div>
                <CardTitle>Learning Roadmap</CardTitle>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  Read-only cohort milestones published for members
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setStatusFilter(filter)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                    statusFilter === filter
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-hairline bg-canvas text-ink-secondary hover:border-violet-brand/35 hover:text-navy-900"
                  )}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-2">
          <div className="space-y-0">
            {visibleMilestones.map((milestone, index) => {
              const cfg =
                statusConfig[milestone.status] || statusConfig.Upcoming;
              const StepIcon = cfg.icon;
              const milestoneNumber =
                milestones.findIndex((item) => item.id === milestone.id) + 1;

              return (
                <div
                  key={milestone.id}
                  className="group relative flex gap-4 sm:gap-6"
                >
                  <div className="relative flex flex-col items-center">
                    <div
                      className={cn(
                        "z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-transform duration-200 group-hover:scale-105",
                        cfg.circle
                      )}
                    >
                      <StepIcon className="h-5 w-5" />
                    </div>

                    {index !== visibleMilestones.length - 1 && (
                      <div className="my-1.5 min-h-12 w-px flex-1 bg-hairline" />
                    )}
                  </div>

                  <div className="mb-5 min-w-0 flex-1 rounded-2xl border border-hairline bg-canvas/55 p-4 transition duration-200 hover:border-violet-brand/30 hover:bg-white hover:shadow-xs sm:p-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                          Milestone {String(milestoneNumber).padStart(2, "0")}
                        </p>
                        <h3 className="mt-0.5 font-heading text-base font-bold text-navy-900">
                          {milestone.title}
                        </h3>
                      </div>

                      <Badge variant={cfg.badge}>{milestone.status}</Badge>
                    </div>

                    <p className="mt-2.5 text-sm leading-6 text-ink-secondary">
                      {milestone.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
            <p className="text-xs text-ink-secondary">
              Update your assigned deliverable status in My Tasks.
            </p>
            <Link to="/tasks">
              <Button variant="outline" size="sm">
                Open My Tasks
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </PageTransition>
  );
}
