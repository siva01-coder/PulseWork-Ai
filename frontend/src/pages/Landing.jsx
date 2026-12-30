import { useEffect } from "react";
import { PageTransition } from "@/components/common";
import AIShowcaseSection from "@/components/landing/AIShowcaseSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import FinalCTASection from "@/components/landing/FinalCTASection";
import HeroSection from "@/components/landing/HeroSection";
import LandingFooter from "@/components/landing/LandingFooter";
import LandingNavbar from "@/components/landing/LandingNavbar";
import LearningProductivitySection from "@/components/landing/LearningProductivitySection";
import StatsSection from "@/components/landing/StatsSection";
import TestimonialsSection from "@/components/landing/TestimonialsSection";
import WorkflowShowcases from "@/components/landing/WorkflowShowcases";

export default function Landing() {
  useEffect(() => {
    document.title = "InternTrack — Internship & Task Operations";
  }, []);

  return (
    <PageTransition className="min-h-screen bg-canvas text-ink">
      <LandingNavbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <StatsSection />
        <WorkflowShowcases />
        <AIShowcaseSection />
        <LearningProductivitySection />
        <TestimonialsSection />
        <FinalCTASection />
      </main>
      <LandingFooter />
    </PageTransition>
  );
}
