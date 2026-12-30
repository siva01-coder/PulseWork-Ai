import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  Mail,
} from "lucide-react";
import AuthLayout from "@/components/auth/AuthLayout";
import { FormField, StatusToast, TextInput } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

const MEMBER_PATHS = new Set(["/", "/tasks", "/progress", "/internship", "/calendar"]);

export default function Login() {
  const { user, loading, login, isAdmin } = useAuth();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    document.title = "Sign in — InternTrack";
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  if (!loading && user) {
    const requestedPath = location.state?.from?.pathname;
    const target = isAdmin
      ? requestedPath?.startsWith("/admin")
        ? requestedPath
        : "/admin"
      : MEMBER_PATHS.has(requestedPath)
        ? requestedPath
        : "/";

    return <Navigate to={target} replace />;
  }

  async function onSubmit(data) {
    setApiError("");
    try {
      await login(data.email.trim(), data.password);
    } catch (err) {
      setApiError(
        err.response?.data?.message ||
          "Unable to sign in. Please verify your email and password."
      );
    }
  }

  return (
    <AuthLayout
      mode="login"
      title="Welcome back"
      subtitle="Sign in to access your tasks, roadmap milestones, and AI Copilot."
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {apiError && (
          <StatusToast
            tone="error"
            message={apiError}
            onDismiss={() => setApiError("")}
          />
        )}

        <FormField
          label="Email address"
          htmlFor="login-email"
          required
          error={errors.email?.message}
        >
          <TextInput
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            icon={Mail}
            hasError={Boolean(errors.email)}
            {...register("email")}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="login-password"
          required
          error={errors.password?.message}
        >
          <TextInput
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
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
              Signing in...
            </>
          ) : (
            <>
              Sign in to Workspace
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </Button>

        <p className="pt-1 text-center text-xs text-ink-secondary">
          New to InternTrack?{" "}
          <Link
            to="/register"
            className="font-semibold text-violet-brand hover:underline"
          >
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
