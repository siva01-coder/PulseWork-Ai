import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Building2,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { cn } from "cn";
import AuthLayout from "@/components/auth/AuthLayout";
import { FormField, StatusToast, TextInput } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Full name must contain at least 3 characters.")
      .max(50, "Full name cannot exceed 50 characters."),
    email: z
      .string()
      .trim()
      .min(1, "Email address is required.")
      .email("Please enter a valid email address."),
    department: z
      .string()
      .trim()
      .max(60, "Department name cannot exceed 60 characters.")
      .optional(),
    role: z.enum(["Member", "Admin"]),
    adminCode: z.string().trim().optional(),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .superRefine((values, ctx) => {
    if (values.password !== values.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Passwords do not match.",
      });
    }
    if (values.role === "Admin" && !values.adminCode) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["adminCode"],
        message: "Admin invite code is required to register as Admin.",
      });
    }
  });

export default function Register() {
  const { user, loading, register: registerAccount, isAdmin } = useAuth();
  const location = useLocation();
  const [selectedRole, setSelectedRole] = useState("Member");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showAdminCode, setShowAdminCode] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    document.title = "Create account — InternTrack";
  }, []);

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      department: "Computer Science",
      role: "Member",
      adminCode: "",
      password: "",
      confirmPassword: "",
    },
  });

  if (!loading && user) {
    const requestedPath = location.state?.from?.pathname;
    const target = isAdmin
      ? requestedPath?.startsWith("/admin")
        ? requestedPath
        : "/admin"
      : "/";
    return <Navigate to={target} replace />;
  }

  function handleRoleChange(role) {
    setSelectedRole(role);
    setValue("role", role, { shouldValidate: true });
    if (role === "Member") {
      setValue("adminCode", "");
      clearErrors("adminCode");
    }
    setApiError("");
  }

  async function onSubmit(data) {
    setApiError("");
    try {
      await registerAccount(
        data.name.trim(),
        data.email.trim(),
        data.password,
        data.department?.trim() || "Computer Science",
        data.role,
        data.adminCode?.trim() || ""
      );
    } catch (err) {
      setApiError(
        err.response?.data?.message ||
          "Unable to create account. Please check your details and try again."
      );
    }
  }

  return (
    <AuthLayout
      mode="register"
      title="Create your account"
      subtitle="Register as a Member or create an Admin account with an invite code."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {apiError && (
          <StatusToast
            tone="error"
            message={apiError}
            onDismiss={() => setApiError("")}
          />
        )}

        {/* Role Selector */}
        <div className="space-y-1.5">
          <span className="block text-sm font-semibold text-ink">
            Account role <span className="text-violet-brand">*</span>
          </span>
          <input type="hidden" {...register("role")} />
          <div
            role="radiogroup"
            aria-label="Account role"
            className="grid grid-cols-2 gap-2.5"
          >
            {[
              {
                value: "Member",
                label: "Member",
                hint: "Student / Intern workspace",
                icon: User,
              },
              {
                value: "Admin",
                label: "Admin",
                hint: "Invite code required",
                icon: ShieldCheck,
              },
            ].map((option) => {
              const Icon = option.icon;
              const active = selectedRole === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => handleRoleChange(option.value)}
                  className={cn(
                    "flex items-start gap-2.5 rounded-2xl border p-3 text-left transition-all",
                    active
                      ? "border-violet-brand bg-violet-soft/75 ring-2 ring-violet-brand/20"
                      : "border-hairline bg-canvas/60 hover:border-navy-900/20 hover:bg-white"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                      active
                        ? "bg-violet-brand text-white"
                        : "bg-white text-ink-secondary"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-navy-900">
                      {option.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-4 text-ink-secondary">
                      {option.hint}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {selectedRole === "Admin" && (
          <FormField
            label="Admin invite code"
            htmlFor="register-admin-code"
            required
            hint="Matches ADMIN_REGISTRATION_CODE configured on the server."
            error={errors.adminCode?.message}
          >
            <TextInput
              id="register-admin-code"
              type={showAdminCode ? "text" : "password"}
              autoComplete="off"
              placeholder="Enter server admin invite code"
              icon={KeyRound}
              hasError={Boolean(errors.adminCode)}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowAdminCode((prev) => !prev)}
                  aria-label={
                    showAdminCode ? "Hide invite code" : "Show invite code"
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-canvas hover:text-navy-900"
                >
                  {showAdminCode ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              }
              {...register("adminCode")}
            />
          </FormField>
        )}

        <FormField
          label="Full name"
          htmlFor="register-name"
          required
          error={errors.name?.message}
        >
          <TextInput
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Ananya Rao"
            icon={User}
            hasError={Boolean(errors.name)}
            {...register("name")}
          />
        </FormField>

        <FormField
          label="Email address"
          htmlFor="register-email"
          required
          error={errors.email?.message}
        >
          <TextInput
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            icon={Mail}
            hasError={Boolean(errors.email)}
            {...register("email")}
          />
        </FormField>

        <FormField
          label="Department"
          htmlFor="register-department"
          hint="Defaults to Computer Science if left unchanged."
          error={errors.department?.message}
        >
          <TextInput
            id="register-department"
            type="text"
            placeholder="Computer Science"
            icon={Building2}
            hasError={Boolean(errors.department)}
            {...register("department")}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="register-password"
          required
          hint="Minimum 8 characters."
          error={errors.password?.message}
        >
          <TextInput
            id="register-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Create a strong password"
            icon={Lock}
            hasError={Boolean(errors.password)}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-canvas hover:text-navy-900"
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

        <FormField
          label="Confirm password"
          htmlFor="register-confirm-password"
          required
          error={errors.confirmPassword?.message}
        >
          <TextInput
            id="register-confirm-password"
            type={showConfirmPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Re-enter your password"
            icon={Lock}
            hasError={Boolean(errors.confirmPassword)}
            trailing={
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary transition hover:bg-canvas hover:text-navy-900"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            }
            {...register("confirmPassword")}
          />
        </FormField>

        <Button
          type="submit"
          variant="brand"
          size="lg"
          disabled={isSubmitting || loading}
          className="w-full"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              {selectedRole === "Admin"
                ? "Create Admin Account"
                : "Create Member Account"}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>

        <p className="pt-1 text-center text-xs text-ink-secondary">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-violet-brand hover:underline"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
