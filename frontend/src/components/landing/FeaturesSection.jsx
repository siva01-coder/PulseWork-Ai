import {
  Bot,
  CalendarDays,
  FileImage,
  GraduationCap,
  ListChecks,
  ShieldCheck,
} from "lucide-react";
import { Reveal, SectionHeading } from "@/components/common";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: ListChecks,
    title: "Structured Task Operations",
    description:
      "Create, categorize, prioritize, and filter engineering tasks across Frontend, Backend, Database, Documentation, and Testing.",
    accent: "bg-violet-soft text-violet-brand",
  },
  {
    icon: FileImage,
    title: "Cloudinary Proof Uploads",
    description:
      "Attach screenshots and deliverable previews (JPG, PNG, WEBP) directly to tasks with instant image previews and cloud persistence.",
    accent: "bg-teal-soft text-[#0E7C59]",
  },
  {
    icon: GraduationCap,
    title: "Weekly Milestone Roadmaps",
    description:
      "Follow a transparent week-by-week internship timeline tracking Completed, In Progress, and Upcoming engineering stages.",
    accent: "bg-sky-50 text-sky-600",
  },
  {
    icon: Bot,
    title: "InternTrack AI Copilot",
    description:
      "Ask context-aware questions about tasks, deadlines, and next priorities from an integrated conversational assistant.",
    accent: "bg-violet-soft text-violet-brand",
  },
  {
    icon: CalendarDays,
    title: "Deadline & Schedule Clarity",
    description:
      "Track development milestones, submission deadlines, and mentor review sessions in one scannable calendar view.",
    accent: "bg-amber-50 text-amber-700",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Access Control",
    description:
      "JWT-authenticated sessions separate Member task execution from Admin team oversight without compromising security.",
    accent: "bg-teal-soft text-[#0E7C59]",
  },
];

export default function FeaturesSection() {
  return (
    <section
      id="features"
      className="border-t border-hairline bg-white py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Platform Capabilities"
            title="Everything an internship team needs in one calm workspace."
            description="Designed around real engineering workflows — from first week onboarding to final backend integration."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={index * 60}>
                <Card variant="interactive" className="h-full">
                  <CardContent className="flex h-full flex-col">
                    <div
                      className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl ${feature.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>

                    <h3 className="font-heading text-lg font-bold text-navy-900">
                      {feature.title}
                    </h3>

                    <p className="mt-2.5 text-sm leading-6 text-ink-secondary">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
