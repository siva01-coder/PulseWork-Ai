import { useState } from "react";
import { Bot, Sparkles } from "lucide-react";
import { cn } from "cn";
import { Reveal, SectionHeading, VideoBackdrop } from "@/components/common";

const promptExamples = [
  {
    id: "deadlines",
    label: "Prioritize deadlines",
    question: "Which tasks should I focus on first this week?",
    answer:
      "Start with High-priority tasks whose due dates fall earliest in the week. Update status from To Do to In Progress as you attach deliverable screenshots.",
  },
  {
    id: "summarize",
    label: "Summarize a task",
    question: "Summarize: Build JWT login & protected dashboard routes",
    answer:
      "Purpose: Secure workspace entry. Key activities: Validate user credentials, persist JWT tokens, and enforce Admin-only route guards. Expected outcome: Authenticated sessions with zero unauthorized route exposure.",
  },
  {
    id: "review",
    label: "Mentor review prep",
    question: "How do I prepare for Friday's mentor review?",
    answer:
      "Verify Week 3 & Week 4 milestone deliverables, attach fresh UI screenshots to completed tasks, and ensure overdue items are either closed or re-scheduled.",
  },
];

export default function AIShowcaseSection() {
  const [selectedPrompt, setSelectedPrompt] = useState(promptExamples[0]);

  return (
    <section id="ai-workspace" className="bg-white py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <VideoBackdrop
          webmSrc="/assets/videos/showcase-bg.webm"
          poster="/assets/videos/showcase-poster.jpg"
          overlayClassName="bg-gradient-to-br from-navy-950/90 via-navy-900/78 to-navy-950/92"
          className="rounded-3xl border border-white/10 shadow-[var(--shadow-elevated)]"
        >
          <div className="grid items-center gap-10 px-6 py-14 sm:px-10 sm:py-16 lg:grid-cols-[1fr_1.15fr] lg:px-14">
            <Reveal direction="left">
              <SectionHeading
                theme="dark"
                eyebrow="AI-Powered Workspace"
                eyebrowIcon={Sparkles}
                title="Built-in AI Copilot and instant task summaries."
                description="Turn dense task descriptions into actionable outlines and ask InternTrack Copilot about your schedule without switching tabs."
              />

              <div className="mt-7 flex flex-wrap gap-2.5">
                {promptExamples.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedPrompt(item)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-xs font-semibold transition",
                      selectedPrompt.id === item.id
                        ? "border-violet-400 bg-violet-brand text-white shadow-lg"
                        : "border-white/15 bg-white/10 text-slate-200 hover:border-white/30 hover:bg-white/15"
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </Reveal>

            <Reveal direction="right" delay={100}>
              <div className="rounded-3xl border border-white/15 bg-navy-950/85 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-brand text-white">
                      <Bot className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-white">
                        InternTrack Copilot
                      </p>
                      <p className="text-xs text-[#6EE7B7]">
                        Gemini-powered assistant preview
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-slate-300">
                    Interactive Demo
                  </span>
                </div>

                <div className="mt-5 space-y-4 text-sm">
                  <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-violet-brand px-4 py-3 text-white">
                    {selectedPrompt.question}
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-brand/20 text-[#6EE7B7]">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                    <div className="rounded-2xl rounded-bl-sm border border-white/10 bg-white/[0.06] px-4 py-3 leading-6 text-slate-200">
                      {selectedPrompt.answer}
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </VideoBackdrop>
      </div>
    </section>
  );
}
