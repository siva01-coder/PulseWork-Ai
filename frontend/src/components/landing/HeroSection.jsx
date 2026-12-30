import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  FileCheck2,
  Sparkles,
} from "lucide-react";
import { Reveal, VideoBackdrop } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useParallax } from "@/hooks/useMotion";
import DashboardPreview from "./DashboardPreview";

export default function HeroSection() {
  const [floatLeftRef, leftOffset] = useParallax(0.08, 22);
  const [floatRightRef, rightOffset] = useParallax(-0.08, 22);

  return (
    <section id="top" className="relative bg-canvas pb-16 sm:pb-24">
      <VideoBackdrop
        webmSrc="/assets/videos/hero-bg.webm"
        poster="/assets/videos/hero-poster.jpg"
        overlayClassName="bg-gradient-to-b from-navy-950/70 via-navy-900/50 to-navy-950/92"
        className="pt-28 pb-44 sm:pt-36 sm:pb-56 lg:pt-40 lg:pb-64"
      >
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Floating hero telemetry pills */}
          <div
            ref={floatLeftRef}
            style={{ transform: `translate3d(0, ${leftOffset}px, 0)` }}
            className="pointer-events-none absolute top-14 left-4 hidden xl:block"
          >
            <div className="animate-[var(--animate-float-slow)] rounded-2xl border border-white/15 bg-navy-900/80 px-4 py-3 text-left shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-brand/20 text-[#34D399]">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-white">
                    Milestone Verified
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Week 2 · React Fundamentals
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div
            ref={floatRightRef}
            style={{ transform: `translate3d(0, ${rightOffset}px, 0)` }}
            className="pointer-events-none absolute top-24 right-4 hidden xl:block"
          >
            <div className="animate-[var(--animate-float-delayed)] rounded-2xl border border-white/15 bg-navy-900/80 px-4 py-3 text-left shadow-2xl backdrop-blur-xl">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-brand/25 text-violet-200">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-white">
                    AI Task Summary
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Ready in one click
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Center copy */}
          <div className="mx-auto max-w-3xl text-center">
            <Reveal direction="down" duration={550}>
              <Badge variant="navy" className="mb-6 gap-2 px-4 py-1.5 text-xs">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-[var(--animate-pulse-ring)] rounded-full bg-teal-brand" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-brand" />
                </span>
                InternTrack 2.0 · Internship Operations Workspace
              </Badge>
            </Reveal>

            <Reveal delay={80} duration={650}>
              <h1 className="font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[4rem] lg:leading-[1.06]">
                Run every internship{" "}
                <span className="text-gradient-brand">milestone &amp; task</span>{" "}
                with clarity.
              </h1>
            </Reveal>

            <Reveal delay={160} duration={650}>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                A unified workspace for engineering interns and mentors to organize
                deliverables, attach visual proof, monitor weekly roadmaps, and
                turn complex tasks into clear AI-powered summaries.
              </p>
            </Reveal>

            <Reveal delay={240} duration={650}>
              <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                <Link to="/register" className="w-full sm:w-auto">
                  <Button variant="brand" size="xl" className="w-full sm:w-auto">
                    Get Started
                    <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-0.5" />
                  </Button>
                </Link>

                <a href="#features" className="w-full sm:w-auto">
                  <Button
                    variant="outline-light"
                    size="xl"
                    className="w-full sm:w-auto"
                  >
                    <Compass className="h-4 w-4" />
                    Explore Features
                  </Button>
                </a>
              </div>
            </Reveal>

            <Reveal delay={320} duration={650}>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-300/90">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-brand" />
                  JWT role-based workspace
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileCheck2 className="h-3.5 w-3.5 text-violet-300" />
                  Cloudinary deliverable uploads
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-teal-brand" />
                  Built-in Gemini AI Copilot
                </span>
              </div>
            </Reveal>
          </div>
        </div>
      </VideoBackdrop>

      {/* Overlapping Product Dashboard Preview */}
      <div className="relative z-20 mx-auto -mt-32 max-w-6xl px-4 sm:-mt-40 sm:px-6 lg:-mt-48 lg:px-8">
        <Reveal direction="up" delay={180} duration={750}>
          <DashboardPreview />
        </Reveal>
      </div>
    </section>
  );
}
