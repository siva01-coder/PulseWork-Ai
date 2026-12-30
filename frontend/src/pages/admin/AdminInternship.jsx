import { useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  CheckCircle2,
  CircleDashed,
  Clock3,
  GraduationCap,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { cn } from "cn";
import {
  AnimatedCounter,
  FormField,
  Modal,
  PageTransition,
  SelectInput,
  StatusToast,
  TextArea,
  TextInput,
} from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  INTERNSHIP_MILESTONES,
  getMilestoneSummary,
} from "@/data/internshipData";
import { loadMilestones, saveMilestones } from "@/data/cohortStorage";

const STATUS_OPTIONS = ["Completed", "In Progress", "Upcoming"];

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

export default function AdminInternship() {
  const [milestones, setMilestones] = useState(() => loadMilestones());
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [formState, setFormState] = useState({
    week: "",
    title: "",
    description: "",
    status: "Upcoming",
  });
  const [formError, setFormError] = useState("");
  const [milestoneToDelete, setMilestoneToDelete] = useState(null);

  useEffect(() => {
    document.title = "Internship Management — InternTrack";
  }, []);

  const summary = useMemo(
    () => getMilestoneSummary(milestones),
    [milestones]
  );

  function persistMilestones(next) {
    setMilestones(next);
    saveMilestones(next);
  }

  function openCreateModal() {
    setEditingMilestone(null);
    setFormError("");
    const nextNum = milestones.length + 1;
    setFormState({
      week: `Week ${nextNum}`,
      title: `Week ${nextNum} – `,
      description: "",
      status: "Upcoming",
    });
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingMilestone(item);
    setFormError("");
    setFormState({
      week: item.week || "",
      title: item.title || "",
      description: item.description || "",
      status: item.status || "Upcoming",
    });
    setModalOpen(true);
  }

  function handleSave(event) {
    event.preventDefault();
    const title = formState.title.trim();
    const description = formState.description.trim();

    if (title.length < 3) {
      setFormError("Milestone title must contain at least 3 characters.");
      return;
    }
    if (description.length < 6) {
      setFormError("Description must contain at least 6 characters.");
      return;
    }

    if (editingMilestone) {
      persistMilestones(
        milestones.map((m) =>
          m.id === editingMilestone.id
            ? {
                ...m,
                week: formState.week.trim() || m.week,
                title,
                description,
                status: formState.status,
              }
            : m
        )
      );
    } else {
      persistMilestones([
        ...milestones,
        {
          id: `ms-${Date.now()}`,
          week: formState.week.trim() || `Week ${milestones.length + 1}`,
          title,
          description,
          status: formState.status,
        },
      ]);
    }

    setModalOpen(false);
  }

  function handleInlineStatus(id, nextStatus) {
    persistMilestones(
      milestones.map((m) => (m.id === id ? { ...m, status: nextStatus } : m))
    );
  }

  function confirmDelete() {
    if (!milestoneToDelete) return;
    persistMilestones(
      milestones.filter((m) => m.id !== milestoneToDelete.id)
    );
    setMilestoneToDelete(null);
  }

  function resetToDefaults() {
    persistMilestones(INTERNSHIP_MILESTONES);
  }

  return (
    <PageTransition className="space-y-7 pb-12">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
            <GraduationCap className="h-3.5 w-3.5" />
            Cohort Curriculum
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Internship Management
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Create milestones, refine descriptions, and update cohort status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="outline" onClick={resetToDefaults}>
            <RotateCcw className="h-4 w-4" />
            Reset defaults
          </Button>
          <Button type="button" variant="brand" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Add Milestone
          </Button>
        </div>
      </section>

      <StatusToast
        tone="info"
        title="Backend endpoint notice"
        message="No backend /api/milestones endpoint exists yet. Milestone edits are saved to browser localStorage on this device and immediately reflect in the Member Internship view here."
      />

      {/* Stats + Overview */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Completed",
            value: summary.completed,
            icon: CheckCircle2,
            accent: "bg-teal-soft text-[#0E7C59]",
          },
          {
            label: "In Progress",
            value: summary.inProgress,
            icon: Clock3,
            accent: "bg-violet-soft text-violet-brand",
          },
          {
            label: "Upcoming",
            value: summary.upcoming,
            icon: CircleDashed,
            accent: "bg-amber-50 text-amber-700",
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

      {/* Progress bar card */}
      <Card>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <BriefcaseBusiness className="h-5 w-5 text-violet-brand" />
              <span className="font-heading text-base font-bold text-navy-900">
                Cohort Roadmap Progress
              </span>
            </div>
            <Badge variant="brand">{summary.progress}%</Badge>
          </div>
          <Progress value={summary.progress} />
          <p className="text-xs text-ink-secondary">
            {summary.completed} of {summary.total} milestones marked Completed.
          </p>
        </CardContent>
      </Card>

      {/* Milestone List */}
      <Card>
        <CardHeader className="border-b border-hairline">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Layers className="h-5 w-5 text-violet-brand" />
              <CardTitle>Cohort Milestones ({milestones.length})</CardTitle>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 pt-2">
          {milestones.map((milestone, index) => {
            const cfg = statusConfig[milestone.status] || statusConfig.Upcoming;
            const StepIcon = cfg.icon;

            return (
              <div
                key={milestone.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-hairline bg-canvas/55 p-4 transition hover:border-violet-brand/30 hover:bg-white sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border",
                      cfg.circle
                    )}
                  >
                    <StepIcon className="h-5 w-5" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      Milestone {String(index + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-0.5 font-heading text-base font-bold text-navy-900">
                      {milestone.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-ink-secondary">
                      {milestone.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label={`Status for ${milestone.title}`}
                    value={milestone.status}
                    onChange={(e) =>
                      handleInlineStatus(milestone.id, e.target.value)
                    }
                    className="h-8.5 cursor-pointer rounded-xl border border-hairline bg-white px-2.5 text-xs font-semibold text-navy-900 outline-none focus:border-violet-brand"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => openEditModal(milestone)}
                    aria-label={`Edit ${milestone.title}`}
                    className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-hairline bg-white text-ink-secondary transition hover:border-violet-brand/40 hover:text-violet-brand"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>

                  {milestones.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setMilestoneToDelete(milestone)}
                      aria-label={`Delete ${milestone.title}`}
                      className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-hairline bg-white text-ink-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Add / Edit Milestone Modal */}
      <Modal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editingMilestone ? "Edit Milestone" : "Create Milestone"}
        description="Updates reflect immediately across the Internship roadmap."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <StatusToast
              tone="error"
              message={formError}
              onDismiss={() => setFormError("")}
            />
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Week label" htmlFor="ms-week">
              <TextInput
                id="ms-week"
                value={formState.week}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, week: e.target.value }))
                }
                placeholder="Week 6"
              />
            </FormField>

            <FormField label="Status" htmlFor="ms-status" required>
              <SelectInput
                id="ms-status"
                value={formState.status}
                onChange={(e) =>
                  setFormState((s) => ({ ...s, status: e.target.value }))
                }
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </SelectInput>
            </FormField>
          </div>

          <FormField label="Milestone title" htmlFor="ms-title" required>
            <TextInput
              id="ms-title"
              value={formState.title}
              onChange={(e) =>
                setFormState((s) => ({ ...s, title: e.target.value }))
              }
              placeholder="e.g. Week 6 – Production Deployment"
            />
          </FormField>

          <FormField label="Description" htmlFor="ms-desc" required>
            <TextArea
              id="ms-desc"
              rows={3}
              value={formState.description}
              onChange={(e) =>
                setFormState((s) => ({ ...s, description: e.target.value }))
              }
              placeholder="Describe the learning outcomes and deliverables..."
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
              {editingMilestone ? "Save Milestone" : "Create Milestone"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Milestone Modal */}
      <Modal
        open={Boolean(milestoneToDelete)}
        onOpenChange={(open) => {
          if (!open) setMilestoneToDelete(null);
        }}
        title="Delete milestone"
        description={`Remove "${milestoneToDelete?.title || ""}" from the roadmap?`}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setMilestoneToDelete(null)}
            >
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={confirmDelete}>
              Delete Milestone
            </Button>
          </>
        }
      >
        <p className="text-xs text-ink-secondary">
          You can restore the default 5 milestones anytime using Reset defaults.
        </p>
      </Modal>
    </PageTransition>
  );
}
