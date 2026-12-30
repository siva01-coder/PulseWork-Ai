import { useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  EyeOff,
  LoaderCircle,
  Mail,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from "lucide-react";
import { cn } from "cn";
import {
  AnimatedCounter,
  EmptyState,
  FormField,
  Modal,
  PageTransition,
  SelectInput,
  SkeletonCard,
  StatusToast,
  TextInput,
} from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const createStudentSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Name must contain at least 3 characters.")
    .max(50, "Name cannot exceed 50 characters."),
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Please enter a valid email address."),
  department: z
    .string()
    .trim()
    .max(60, "Department cannot exceed 60 characters.")
    .optional(),
  role: z.enum(["Member", "Admin"]),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export default function AdminStudents() {
  const navigate = useNavigate();
  const {
    users = [],
    tasks = [],
    loading = false,
    createUser,
    updateUser,
    deleteUser,
  } = useOutletContext() || {};

  const [query, setQuery] = useState("");
  const [roleScope, setRoleScope] = useState("students");
  const [statusFilter, setStatusFilter] = useState("all");

  const [createOpen, setCreateOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const [selectedProfile, setSelectedProfile] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    document.title = "Student Management — InternTrack";
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createStudentSchema),
    defaultValues: {
      name: "",
      email: "",
      department: "Computer Science",
      role: "Member",
      password: "",
    },
  });

  const enrichedUsers = useMemo(() => {
    return users.map((account) => {
      const assignedTasks = tasks.filter(
        (task) => (task.assignedTo?._id || task.assignedTo) === account._id
      );
      const completed = assignedTasks.filter(
        (t) => t.status === "Completed"
      ).length;
      const inProgress = assignedTasks.filter(
        (t) => t.status === "In Progress"
      ).length;
      const toDo = assignedTasks.length - completed - inProgress;
      const progress = assignedTasks.length
        ? Math.round((completed / assignedTasks.length) * 100)
        : 0;

      return {
        ...account,
        assignedTasks,
        completedCount: completed,
        inProgressCount: inProgress,
        toDoCount: toDo,
        progress,
      };
    });
  }, [users, tasks]);

  const studentsOnly = useMemo(
    () => enrichedUsers.filter((u) => u.role !== "Admin"),
    [enrichedUsers]
  );

  const visibleAccounts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrichedUsers.filter((account) => {
      if (roleScope === "students" && account.role === "Admin") return false;
      if (statusFilter === "active" && account.isActive === false) return false;
      if (statusFilter === "inactive" && account.isActive !== false)
        return false;

      if (!q) return true;
      return (
        account.name?.toLowerCase().includes(q) ||
        account.email?.toLowerCase().includes(q) ||
        account.department?.toLowerCase().includes(q)
      );
    });
  }, [enrichedUsers, query, roleScope, statusFilter]);

  async function handleCreateSubmit(data) {
    setFormError("");
    setActionMessage("");
    try {
      await createUser({
        name: data.name.trim(),
        email: data.email.trim(),
        department: data.department?.trim() || "Computer Science",
        role: data.role,
        password: data.password,
      });
      setActionMessage(`Account created for ${data.name.trim()}.`);
      reset();
      setCreateOpen(false);
    } catch (err) {
      setFormError(
        err.response?.data?.message || "Unable to create user account."
      );
    }
  }

  async function handleToggleActive(account) {
    setActionError("");
    setActionMessage("");
    setBusyId(account._id);
    try {
      await updateUser(account._id, {
        isActive: account.isActive === false,
      });
      setActionMessage(
        `${account.name} is now ${
          account.isActive === false ? "Active" : "Inactive"
        }.`
      );
      if (selectedProfile?._id === account._id) {
        setSelectedProfile((prev) =>
          prev ? { ...prev, isActive: prev.isActive === false } : null
        );
      }
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to update student status."
      );
    } finally {
      setBusyId("");
    }
  }

  async function confirmDeleteUser() {
    if (!userToDelete) return;
    setBusyId(userToDelete._id);
    setActionError("");
    setActionMessage("");
    try {
      await deleteUser(userToDelete._id);
      setActionMessage(`Removed account ${userToDelete.name}.`);
      if (selectedProfile?._id === userToDelete._id) {
        setSelectedProfile(null);
      }
      setUserToDelete(null);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to delete user account."
      );
    } finally {
      setBusyId("");
    }
  }

  const activeProfileData = useMemo(() => {
    if (!selectedProfile) return null;
    return (
      enrichedUsers.find((u) => u._id === selectedProfile._id) ||
      selectedProfile
    );
  }, [enrichedUsers, selectedProfile]);

  return (
    <PageTransition className="space-y-7 pb-12">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-violet-brand">
            <Users className="h-3.5 w-3.5" />
            Cohort Directory
          </div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
            Student Management
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Monitor student profiles, assigned task velocity, and account status.
          </p>
        </div>

        <Button
          type="button"
          variant="brand"
          onClick={() => {
            setFormError("");
            setCreateOpen(true);
          }}
        >
          <UserPlus className="h-4 w-4" />
          Add Student / User
        </Button>
      </section>

      {actionMessage && (
        <StatusToast
          tone="success"
          message={actionMessage}
          onDismiss={() => setActionMessage("")}
        />
      )}
      {actionError && (
        <StatusToast
          tone="error"
          message={actionError}
          onDismiss={() => setActionError("")}
        />
      )}

      {/* Summary Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total Students",
            value: studentsOnly.length,
            subtitle: "Member accounts in cohort",
            icon: Users,
            accent: "bg-violet-soft text-violet-brand",
          },
          {
            label: "Active Students",
            value: studentsOnly.filter((s) => s.isActive !== false).length,
            subtitle: "Enabled access",
            icon: UserCheck,
            accent: "bg-teal-soft text-[#0E7C59]",
          },
          {
            label: "Inactive Accounts",
            value: studentsOnly.filter((s) => s.isActive === false).length,
            subtitle: "Suspended or archived",
            icon: UserX,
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

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search students by name, email, or department..."
              aria-label="Search students"
              className="h-10 w-full rounded-xl border border-hairline bg-canvas pr-4 pl-10 text-sm text-ink outline-none focus:border-violet-brand focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-hairline bg-canvas p-1">
              <button
                type="button"
                onClick={() => setRoleScope("students")}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  roleScope === "students"
                    ? "bg-white text-navy-900 shadow-xs"
                    : "text-ink-secondary hover:text-navy-900"
                )}
              >
                Students Only
              </button>
              <button
                type="button"
                onClick={() => setRoleScope("all")}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-semibold transition",
                  roleScope === "all"
                    ? "bg-white text-navy-900 shadow-xs"
                    : "text-ink-secondary hover:text-navy-900"
                )}
              >
                All Users ({users.length})
              </button>
            </div>

            <select
              aria-label="Filter by account status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-9 rounded-xl border border-hairline bg-white px-3 text-xs font-semibold text-navy-900 outline-none focus:border-violet-brand"
            >
              <option value="all">All statuses</option>
              <option value="active">Active only</option>
              <option value="inactive">Inactive only</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Student Cards Grid */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : visibleAccounts.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching accounts found"
          description="Adjust your search filter or add a new student account to begin assigning tasks."
          action={
            <Button
              variant="brand"
              size="sm"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Add Student
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleAccounts.map((account) => {
            const initials =
              account.name
                ?.split(" ")
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p.charAt(0).toUpperCase())
                .join("") || "U";
            const isActive = account.isActive !== false;

            return (
              <Card key={account._id} variant="interactive">
                <CardContent className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-navy-900 font-heading text-sm font-bold text-white">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <h2 className="truncate font-heading text-base font-bold text-navy-900">
                          {account.name}
                        </h2>
                        <p className="truncate text-xs text-ink-secondary">
                          {account.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <Badge
                        variant={account.role === "Admin" ? "brand" : "outline"}
                      >
                        {account.role}
                      </Badge>
                      <Badge variant={isActive ? "teal" : "rose"}>
                        {isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-ink-secondary">
                    <Building2 className="h-3.5 w-3.5 text-violet-brand" />
                    <span>{account.department || "Computer Science"}</span>
                  </div>

                  {/* Assigned Task Progress */}
                  <div className="rounded-2xl border border-hairline bg-canvas/60 p-3.5">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-semibold text-navy-900">
                        Assigned Progress
                      </span>
                      <span className="font-bold text-violet-brand tabular-nums">
                        {account.progress}%
                      </span>
                    </div>
                    <Progress value={account.progress} />
                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-ink-secondary">
                      <span>{account.assignedTasks.length} assigned</span>
                      <span>
                        {account.completedCount} done ·{" "}
                        {account.assignedTasks.length - account.completedCount}{" "}
                        open
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedProfile(account)}
                    >
                      View Profile
                    </Button>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={busyId === account._id}
                        onClick={() => handleToggleActive(account)}
                      >
                        {isActive ? "Deactivate" : "Activate"}
                      </Button>

                      <button
                        type="button"
                        disabled={busyId === account._id}
                        onClick={() => setUserToDelete(account)}
                        aria-label={`Delete ${account.name}`}
                        className="inline-flex h-8.5 w-8.5 items-center justify-center rounded-lg border border-hairline text-ink-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Individual Student Profile Modal */}
      <Modal
        open={Boolean(activeProfileData)}
        onOpenChange={(open) => {
          if (!open) setSelectedProfile(null);
        }}
        title={activeProfileData?.name || "Student Profile"}
        description={activeProfileData?.email || ""}
        className="sm:max-w-xl"
        footer={
          activeProfileData && (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedProfile(null)}
              >
                Close
              </Button>
              <Button
                type="button"
                variant="brand"
                onClick={() => {
                  const id = activeProfileData._id;
                  setSelectedProfile(null);
                  navigate(`/admin/tasks?student=${id}`);
                }}
              >
                Manage Assigned Tasks
                <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          )
        }
      >
        {activeProfileData && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">
                {activeProfileData.department || "Computer Science"}
              </Badge>
              <Badge
                variant={
                  activeProfileData.role === "Admin" ? "brand" : "secondary"
                }
              >
                {activeProfileData.role}
              </Badge>
              <Badge
                variant={
                  activeProfileData.isActive === false ? "rose" : "teal"
                }
              >
                {activeProfileData.isActive === false ? "Inactive" : "Active"}
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-2xl border border-hairline bg-canvas p-4 text-center">
              <div>
                <p className="text-xs text-ink-secondary">Assigned</p>
                <p className="mt-1 font-heading text-xl font-bold text-navy-900">
                  {activeProfileData.assignedTasks?.length || 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-secondary">Completed</p>
                <p className="mt-1 font-heading text-xl font-bold text-[#0E7C59]">
                  {activeProfileData.completedCount || 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-secondary">Completion</p>
                <p className="mt-1 font-heading text-xl font-bold text-violet-brand">
                  {activeProfileData.progress || 0}%
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Assigned Tasks
              </p>
              {!activeProfileData.assignedTasks?.length ? (
                <p className="rounded-xl border border-dashed border-hairline p-4 text-center text-xs text-ink-secondary">
                  No tasks assigned to this student yet.
                </p>
              ) : (
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                  {activeProfileData.assignedTasks.map((task) => (
                    <div
                      key={task._id || task.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-hairline bg-canvas/55 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-navy-900">
                          {task.title}
                        </p>
                        <p className="text-ink-secondary">
                          {task.category} · {task.priority || "Medium"}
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
                        {task.status === "Completed" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock3 className="h-3 w-3" />
                        )}
                        {task.status || "To Do"}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Create User Modal */}
      <Modal
        open={createOpen}
        onOpenChange={(open) => {
          if (!isSubmitting) setCreateOpen(open);
        }}
        title="Add Student or Admin User"
        description="Creates an account directly via POST /api/users (Admin only)."
      >
        <form
          onSubmit={handleSubmit(handleCreateSubmit)}
          noValidate
          className="space-y-4"
        >
          {formError && (
            <StatusToast
              tone="error"
              message={formError}
              onDismiss={() => setFormError("")}
            />
          )}

          <FormField
            label="Full name"
            htmlFor="student-name"
            required
            error={errors.name?.message}
          >
            <TextInput
              id="student-name"
              placeholder="e.g. Priya Sharma"
              hasError={Boolean(errors.name)}
              {...register("name")}
            />
          </FormField>

          <FormField
            label="Email address"
            htmlFor="student-email"
            required
            error={errors.email?.message}
          >
            <TextInput
              id="student-email"
              type="email"
              icon={Mail}
              placeholder="student@company.com"
              hasError={Boolean(errors.email)}
              {...register("email")}
            />
          </FormField>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Department"
              htmlFor="student-department"
              error={errors.department?.message}
            >
              <TextInput
                id="student-department"
                placeholder="Computer Science"
                hasError={Boolean(errors.department)}
                {...register("department")}
              />
            </FormField>

            <FormField
              label="Role"
              htmlFor="student-role"
              required
              error={errors.role?.message}
            >
              <SelectInput
                id="student-role"
                hasError={Boolean(errors.role)}
                {...register("role")}
              >
                <option value="Member">Member (Student)</option>
                <option value="Admin">Admin</option>
              </SelectInput>
            </FormField>
          </div>

          <FormField
            label="Temporary Password"
            htmlFor="student-password"
            required
            hint="Minimum 8 characters."
            error={errors.password?.message}
          >
            <TextInput
              id="student-password"
              type={showPassword ? "text" : "password"}
              placeholder="Minimum 8 characters"
              hasError={Boolean(errors.password)}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-canvas"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
              {...register("password")}
            />
          </FormField>

          <div className="flex items-center justify-end gap-2 border-t border-hairline pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="brand" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Create Account
                </>
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(userToDelete)}
        onOpenChange={(open) => {
          if (!open && !busyId) setUserToDelete(null);
        }}
        title="Delete user account"
        description={`Remove "${userToDelete?.name || ""}" (${
          userToDelete?.email || ""
        })? This cannot be undone.`}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              disabled={Boolean(busyId)}
              onClick={() => setUserToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={Boolean(busyId)}
              onClick={confirmDeleteUser}
            >
              {busyId ? "Deleting..." : "Delete Account"}
            </Button>
          </>
        }
      >
        <p className="text-xs text-ink-secondary">
          Tasks previously assigned to this user will remain in the workspace as
          historical deliverables.
        </p>
      </Modal>
    </PageTransition>
  );
}
