import { CalendarDays, Code2, Flag, Layers, Users } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/common";
import { Badge } from "@/components/ui/badge";

const cadenceItems = [
  {
    type: "Development",
    date: "Nov 27",
    title: "Complete dashboard UI",
    note: "Component craft & layout polish",
    icon: Code2,
    badge: "brand",
  },
  {
    type: "Deadline",
    date: "Nov 28",
    title: "Submit task form",
    note: "Validation & upload verification",
    icon: Flag,
    badge: "amber",
  },
  {
    type: "Meeting",
    date: "Nov 30",
    title: "Mentor review",
    note: "Feedback & next sprint alignment",
    icon: Users,
    badge: "sky",
  },
];

export default function LearningProductivitySection() {
  return (
    <section className="border-t border-hairline bg-canvas py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="Learning & Rhythm"
            eyebrowIcon={Layers}
            title="Consistent weekly habits beat last-minute crunch."
            description="InternTrack connects daily development tasks with calendar checkpoints so interns build shipping discipline every week."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {cadenceItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={index * 80}>
                <div className="flex h-full flex-col justify-between rounded-3xl border border-hairline bg-white p-6 shadow-[var(--shadow-card)] transition duration-300 hover:-translate-y-1 hover:border-violet-brand/30 hover:shadow-[var(--shadow-elevated)]">
                  <div>
                    <div className="flex items-center justify-between">
                      <Badge variant={item.badge}>{item.type}</Badge>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
                        <CalendarDays className="h-3.5 w-3.5 text-violet-brand" />
                        {item.date}
                      </span>
                    </div>

                    <div className="mt-6 flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-canvas text-navy-900">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <h3 className="font-heading text-base font-bold text-navy-900">
                          {item.title}
                        </h3>
                        <p className="text-xs text-ink-secondary">{item.note}</p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-6 border-t border-hairline pt-4 text-xs text-ink-muted">
                    Aligned with InternTrack Calendar view
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
