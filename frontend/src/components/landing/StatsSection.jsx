import { Activity } from "lucide-react";
import { AnimatedCounter, Reveal, VideoBackdrop } from "@/components/common";

const platformStats = [
  {
    value: 5,
    suffix: "",
    label: "Engineering Categories",
    detail: "Frontend, Backend, Database, Docs & Testing",
  },
  {
    value: 5,
    suffix: " Wks",
    label: "Structured Milestones",
    detail: "Guided progression from setup to production",
  },
  {
    value: 5,
    suffix: " MB",
    label: "Visual Proof Uploads",
    detail: "Direct Cloudinary attachment pipeline",
  },
  {
    value: 100,
    suffix: "%",
    label: "JWT Role Scoped",
    detail: "Protected routes for Members and Admins",
  },
];

export default function StatsSection() {
  return (
    <section className="py-6 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <VideoBackdrop
          webmSrc="/assets/videos/showcase-bg.webm"
          poster="/assets/videos/showcase-poster.jpg"
          overlayClassName="bg-gradient-to-br from-navy-950/88 via-navy-900/75 to-navy-950/92"
          className="rounded-3xl border border-white/10 shadow-[var(--shadow-elevated)]"
        >
          <div className="px-6 py-14 sm:px-10 sm:py-16 lg:px-14">
            <Reveal>
              <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-10 lg:flex-row lg:items-end">
                <div className="max-w-xl">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200">
                    <Activity className="h-3.5 w-3.5 text-teal-brand" />
                    Built for Focused Delivery
                  </div>
                  <h2 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Architecture engineered for measurable daily momentum.
                  </h2>
                </div>
                <p className="max-w-md text-sm leading-6 text-slate-300">
                  Every dashboard counter, deadline reminder, and AI summary in
                  InternTrack reads straight from live workspace state.
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {platformStats.map((stat, index) => (
                <Reveal key={stat.label} delay={index * 70}>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-md transition hover:border-violet-brand/40 hover:bg-white/[0.07]">
                    <p className="font-heading text-3xl font-bold text-white sm:text-4xl">
                      <AnimatedCounter
                        value={stat.value}
                        suffix={stat.suffix}
                      />
                    </p>
                    <p className="mt-2 text-sm font-semibold text-violet-200">
                      {stat.label}
                    </p>
                    <p className="mt-1.5 text-xs leading-5 text-slate-400">
                      {stat.detail}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </VideoBackdrop>
      </div>
    </section>
  );
}
