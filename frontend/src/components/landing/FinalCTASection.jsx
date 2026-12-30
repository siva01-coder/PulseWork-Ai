import { Link } from "react-router-dom";
import { ArrowRight, LogIn } from "lucide-react";
import { Reveal, VideoBackdrop } from "@/components/common";
import { Button } from "@/components/ui/button";

export default function FinalCTASection() {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <VideoBackdrop
          webmSrc="/assets/videos/hero-bg.webm"
          poster="/assets/videos/hero-poster.jpg"
          overlayClassName="bg-gradient-to-br from-navy-950/88 via-navy-900/75 to-navy-950/92"
          className="rounded-3xl border border-white/10 shadow-[var(--shadow-elevated)]"
        >
          <div className="px-6 py-16 text-center sm:px-12 sm:py-20">
            <Reveal>
              <h2 className="mx-auto max-w-2xl font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                Bring structure and momentum to your internship today.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-slate-300">
                Create your workspace account in seconds or sign in to continue
                tracking tasks, milestones, and deliverables.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                <Link to="/register" className="w-full sm:w-auto">
                  <Button variant="brand" size="xl" className="w-full sm:w-auto">
                    Create Workspace Account
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/login" className="w-full sm:w-auto">
                  <Button
                    variant="outline-light"
                    size="xl"
                    className="w-full sm:w-auto"
                  >
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Button>
                </Link>
              </div>
            </Reveal>
          </div>
        </VideoBackdrop>
      </div>
    </section>
  );
}
