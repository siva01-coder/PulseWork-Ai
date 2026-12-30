import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { cn } from "cn";
import { BrandLogo, PageTransition, VideoBackdrop } from "@/components/common";

const highlights = [
  {
    icon: CheckCircle2,
    title: "Structured Weekly Milestones",
    text: "Track setup, React fundamentals, form validation, and backend delivery.",
  },
  {
    icon: FileCheck2,
    title: "Cloudinary Proof Attachments",
    text: "Upload screenshots directly to deliverables with instant preview.",
  },
  {
    icon: Sparkles,
    title: "Integrated AI Copilot",
    text: "Summarize tasks and prioritize upcoming deadlines inside one workspace.",
  },
];

export default function AuthLayout({
  mode = "login",
  title,
  subtitle,
  children,
}) {
  return (
    <div className="min-h-screen bg-canvas text-ink lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      {/* Left Cinematic Video Panel (Desktop) */}
      <VideoBackdrop
        webmSrc="/assets/videos/auth-bg.webm"
        poster="/assets/videos/auth-poster.jpg"
        overlayClassName="bg-gradient-to-br from-navy-950/82 via-navy-900/68 to-navy-950/92"
        className="hidden lg:flex lg:min-h-screen lg:flex-col lg:justify-between"
      >
        <div className="flex min-h-screen flex-col justify-between p-10 xl:p-14">
          {/* Top bar */}
          <div className="flex items-center justify-between gap-4">
            <Link to="/" aria-label="Return to InternTrack landing page">
              <BrandLogo
                tone="light"
                size="md"
                subtitle="Internship & Task Operations"
              />
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-slate-200 backdrop-blur-md transition hover:border-white/30 hover:bg-white/15 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to home
            </Link>
          </div>

          {/* Center narrative */}
          <div className="my-auto max-w-lg py-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-violet-200 backdrop-blur-md">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-brand" />
              JWT-Secured Workspace Access
            </div>

            <h1 className="font-heading text-3xl font-bold tracking-tight text-white xl:text-4xl xl:leading-[1.15]">
              One calm workspace for every internship sprint.
            </h1>

            <p className="mt-4 text-sm leading-7 text-slate-300 xl:text-base">
              Keep your daily tasks, deliverable attachments, milestone roadmap,
              and AI guidance synchronized across every week of your cohort.
            </p>

            <div className="mt-8 space-y-3.5">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-brand/25 text-violet-200">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-300">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer line */}
          <div className="flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
            <span>InternTrack © 2026</span>
            <span>Role-Based Internship Operations</span>
          </div>
        </div>
      </VideoBackdrop>

      {/* Right Form Panel */}
      <div className="flex min-h-screen flex-col justify-between bg-mesh-light">
        {/* Mobile top header with atmospheric mini backdrop */}
        <VideoBackdrop
          webmSrc="/assets/videos/auth-bg.webm"
          poster="/assets/videos/auth-poster.jpg"
          disableOnMobile
          overlayClassName="bg-gradient-to-r from-navy-950/90 to-navy-900/80"
          className="lg:hidden"
        >
          <div className="flex items-center justify-between px-4 py-4 sm:px-6">
            <Link to="/" aria-label="Return to InternTrack landing page">
              <BrandLogo tone="light" size="sm" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>
        </VideoBackdrop>

        <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8 lg:px-12">
          <PageTransition className="w-full max-w-[440px]">
            <div className="rounded-3xl border border-hairline bg-white p-6 shadow-[var(--shadow-elevated)] sm:p-8">
              {/* Mode switcher */}
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="mb-7 grid grid-cols-2 rounded-2xl border border-hairline bg-canvas p-1"
              >
                <Link
                  to="/login"
                  role="tab"
                  aria-selected={mode === "login"}
                  className={cn(
                    "rounded-xl py-2.5 text-center text-xs font-semibold transition-all sm:text-sm",
                    mode === "login"
                      ? "bg-white text-navy-900 shadow-xs"
                      : "text-ink-secondary hover:text-navy-900"
                  )}
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  role="tab"
                  aria-selected={mode === "register"}
                  className={cn(
                    "rounded-xl py-2.5 text-center text-xs font-semibold transition-all sm:text-sm",
                    mode === "register"
                      ? "bg-white text-navy-900 shadow-xs"
                      : "text-ink-secondary hover:text-navy-900"
                  )}
                >
                  Create account
                </Link>
              </div>

              <div className="mb-6">
                <h2 className="font-heading text-2xl font-bold tracking-tight text-navy-900">
                  {title}
                </h2>
                {subtitle && (
                  <p className="mt-1.5 text-sm leading-6 text-ink-secondary">
                    {subtitle}
                  </p>
                )}
              </div>

              {children}
            </div>
          </PageTransition>
        </main>

        <footer className="px-6 py-5 text-center text-xs text-ink-muted lg:text-right">
          Protected by JWT authentication · InternTrack 2.0
        </footer>
      </div>
    </div>
  );
}
