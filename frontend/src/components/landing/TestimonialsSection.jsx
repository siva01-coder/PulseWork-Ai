import { Quote } from "lucide-react";
import { Reveal, SectionHeading } from "@/components/common";
import { Badge } from "@/components/ui/badge";

const sampleTestimonials = [
  {
    quote:
      "Having weekly milestones, task attachments, and AI summaries in one calm interface makes weekly mentor reviews effortless.",
    author: "Ananya R.",
    role: "Sample Frontend Intern Profile",
    initials: "AR",
  },
  {
    quote:
      "Separating Member task tracking from Admin team oversight keeps everyone focused without cluttering the daily workspace.",
    author: "Karthik V.",
    role: "Sample Engineering Mentor Profile",
    initials: "KV",
  },
  {
    quote:
      "Attaching screenshot proof directly to tasks gives clear context before code reviews, and Copilot helps prioritize tight deadlines.",
    author: "Meera N.",
    role: "Sample Full-Stack Intern Profile",
    initials: "MN",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="border-t border-hairline bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col items-center text-center">
            <SectionHeading
              align="center"
              eyebrow="Workspace Perspectives"
              title="Designed for clarity from day one."
              description="Preview how engineering interns and mentors structure their daily cadence with InternTrack."
            />
            <Badge variant="outline" className="mt-4">
              Sample Preview Content · Illustrative Testimonials
            </Badge>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {sampleTestimonials.map((item, index) => (
            <Reveal key={item.author} delay={index * 80}>
              <article className="flex h-full flex-col justify-between rounded-3xl border border-hairline bg-canvas/55 p-6 shadow-[var(--shadow-card)]">
                <div>
                  <Quote className="h-5 w-5 text-violet-brand/70" />
                  <p className="mt-4 text-sm leading-7 text-ink">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-hairline pt-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-xs font-bold text-white">
                    {item.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      {item.author}
                    </p>
                    <p className="text-xs text-ink-secondary">{item.role}</p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
