import { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  ListTodo,
} from "lucide-react";
import { cn } from "cn";
import {
  AnimatedCounter,
  EmptyState,
  PageTransition,
  SkeletonStatGrid,
} from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getMilestoneSummary } from "@/data/internshipData";
import {
  MILESTONES_UPDATED_EVENT,
  loadMilestones,
} from "@/data/cohortStorage";

const CATEGORIES = [
  "Frontend",
  "Backend",
  "Database",
  "Documentation",
  "Testing",
];
const PRIORITIES = ["High", "Medium", "Low"];

export default function MemberProgress() {
  const { tasks = [], loading = false } = useOutletContext() || {};

  const [milestones, setMilestones] = useState(() => loadMilestones());

  useEffect(() => {
    document.title = "Personal Progress Report — InternTrack";
    const sync = () => setMilestones(loadMilestones());
    window.addEventListener(MILESTONES_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(MILESTONES_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const inProgress = tasks.filter((t) => t.status === "In Progress").length;
    const toDo = tasks.filter((t) => (t.status || "To Do") === "To Do").length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const overdue = tasks.filter((t) => {
      if (!t.dueDate || t.status === "Completed") return false;
      const due = new Date(t.dueDate);
      return !Number.isNaN(due.getTime()) && due < today;
    }).length;

    const rate = total ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, toDo, overdue, rate };
  }, [tasks]);

  const categoryProgress = useMemo(() => {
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

  const priorityProgress = useMemo(() => {
    return PRIORITIES.map((priority) => {
      const list = tasks.filter(
        (t) => (t.priority || "Medium") === priority
      );
      const done = list.filter((t) => t.status === "Completed").length;
      return {
        priority,
        total: list.length,
        completed: done,
        rate: list.length ? Math.round((done / list.length) * 100) : 0,
      };
    });
  }, [tasks]);

  const milestoneSummary = useMemo(
    () => getMilestoneSummary(milestones),
    [milestones]
  );

  return (
    <PageTransition className="space-y-7 pb-12">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
            <BarChart3 className="h-3.5 w-3.5" />
            Personal Metrics
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Personal Progress Report
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Detailed completion report across your assigned tasks and internship
            milestones.
          </p>
        </div>

        <Link to="/tasks">
          <Button variant="brand">
            Update Task Progress
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </section>

      {loading ? (
        <SkeletonStatGrid count={4} />
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Completion Rate",
              value: stats.rate,
              suffix: "%",
              note: `${stats.completed} of ${stats.total} completed`,
              icon: CheckCircle2,
              accent: "bg-teal-soft text-[#0E7C59]",
            },
            {
              label: "In Progress",
              value: stats.inProgress,
              suffix: "",
              note: "Active deliverables",
              icon: Clock3,
              accent: "bg-violet-soft text-violet-brand",
            },
            {
              label: "To Do",
              value: stats.toDo,
              suffix: "",
              note: "Queued tasks",
              icon: ListTodo,
              accent: "bg-amber-50 text-amber-700",
            },
            {
              label: "Overdue",
              value: stats.overdue,
              suffix: "",
              note: "Past due date",
              icon: AlertCircle,
              accent: "bg-rose-50 text-rose-600",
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

      {!loading && stats.total === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No progress data yet"
          description="Your personal breakdown by category and priority will appear once tasks are assigned to you."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="border-b border-hairline">
              <CardTitle>Completion by Category</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {categoryProgress.map((item) => (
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

          <Card>
            <CardHeader className="border-b border-hairline">
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Completion by Priority &amp; Roadmap</CardTitle>
                <Badge variant="teal">
                  Roadmap {milestoneSummary.progress}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {priorityProgress.map((item) => (
                <div key={item.priority} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-navy-900">
                      {item.priority} Priority
                    </span>
                    <span className="text-ink-secondary tabular-nums">
                      {item.completed}/{item.total} ({item.rate}%)
                    </span>
                  </div>
                  <Progress value={item.rate} />
                </div>
              ))}

              <div className="rounded-2xl border border-hairline bg-canvas p-4 text-xs">
                <div className="flex items-center justify-between font-semibold text-navy-900">
                  <span>Cohort Internship Milestones</span>
                  <span>
                    {milestoneSummary.completed}/{milestoneSummary.total}
                  </span>
                </div>
                <Progress value={milestoneSummary.progress} className="mt-2.5" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </PageTransition>
  );
}
