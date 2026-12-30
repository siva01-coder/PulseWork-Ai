import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, LayoutDashboard, Menu, X } from "lucide-react";
import { cn } from "cn";
import { BrandLogo } from "@/components/common";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Workflow", href: "#workflow" },
  { label: "AI Copilot", href: "#ai-workspace" },
  { label: "Roadmap", href: "#internship-showcase" },
];

export default function LandingNavbar() {
  const { user, isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const workspacePath = isAdmin ? "/admin" : "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-hairline bg-white/90 py-3 text-navy-900 shadow-[0_8px_28px_-14px_rgba(16,24,39,0.16)] backdrop-blur-xl"
          : "border-b border-white/10 bg-navy-950/30 py-4 text-white backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a href="#top" aria-label="InternTrack Home" className="shrink-0">
          <BrandLogo tone={scrolled ? "dark" : "light"} size="md" />
        </a>

        <nav
          aria-label="Landing navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
                scrolled
                  ? "text-ink-secondary hover:bg-canvas hover:text-navy-900"
                  : "text-slate-200 hover:bg-white/10 hover:text-white"
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <Link to={workspacePath}>
              <Button variant="brand" size="default">
                <LayoutDashboard className="h-4 w-4" />
                Open Workspace
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button
                  variant={scrolled ? "ghost" : "ghost-light"}
                  size="default"
                >
                  Sign in
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="brand" size="default">
                  Get Started
                  <ArrowRight className="h-4 w-4 transition-transform group-hover/button:translate-x-0.5" />
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className={cn(
            "inline-flex h-10 w-10 items-center justify-center rounded-xl border transition md:hidden",
            scrolled
              ? "border-hairline bg-white text-navy-900 hover:bg-canvas"
              : "border-white/15 bg-white/10 text-white hover:bg-white/15"
          )}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          className={cn(
            "border-t px-4 py-4 md:hidden",
            scrolled
              ? "border-hairline bg-white text-navy-900"
              : "border-white/10 bg-navy-950/95 text-white backdrop-blur-xl"
          )}
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                  scrolled
                    ? "text-ink-secondary hover:bg-canvas hover:text-navy-900"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-current/10 pt-4">
            {user ? (
              <Link to={workspacePath} onClick={() => setMobileOpen(false)}>
                <Button variant="brand" className="w-full">
                  <LayoutDashboard className="h-4 w-4" />
                  Open Workspace
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button
                    variant={scrolled ? "outline" : "outline-light"}
                    className="w-full"
                  >
                    Sign in
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="brand" className="w-full">
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
