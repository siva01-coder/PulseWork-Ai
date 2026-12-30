import { Link } from "react-router-dom";
import { BrandLogo } from "@/components/common";

export default function LandingFooter() {
  return (
    <footer className="border-t border-white/10 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <BrandLogo
              tone="light"
              size="md"
              subtitle="Internship & Task Operations"
            />
            <p className="mt-3 max-w-sm text-xs leading-5 text-slate-400">
              Built for structured engineering internships, milestone clarity,
              and AI-assisted task workflows.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-white">
              Workflow
            </a>
            <a href="#ai-workspace" className="transition hover:text-white">
              AI Copilot
            </a>
            <Link to="/login" className="transition hover:text-white">
              Sign in
            </Link>
            <Link to="/register" className="transition hover:text-white">
              Create account
            </Link>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>InternTrack © 2026. All rights reserved.</p>
          <p>React · Tailwind CSS v4 · Express · MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
