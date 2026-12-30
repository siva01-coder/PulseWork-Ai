import { useEffect, useRef, useState } from "react";

/**
 * Tracks the user's `prefers-reduced-motion` OS/browser setting.
 */
export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return false;
    }
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (event) => setReduced(event.matches);

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }

    mediaQuery.addListener(handleChange);
    return () => mediaQuery.removeListener(handleChange);
  }, []);

  return reduced;
}

/**
 * Observes element visibility in the viewport for scroll-triggered animations.
 */
export function useInView({
  threshold = 0.14,
  rootMargin = "0px 0px -48px 0px",
  once = true,
} = {}) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [inView, setInView] = useState(() => {
    if (typeof window === "undefined") return false;
    return typeof IntersectionObserver === "undefined";
  });

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      const frame = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          setInView(true);
          if (once) {
            observer.unobserve(node);
          }
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once, reducedMotion]);

  return [ref, reducedMotion ? true : inView];
}

/**
 * Smoothly animates a numeric value from 0 to `target` using cubic ease-out.
 */
export function useCountUp(target, { duration = 1200, enabled = true, decimals = 0 } = {}) {
  const reducedMotion = usePrefersReducedMotion();
  const numericTarget = Number(target) || 0;
  const [displayValue, setDisplayValue] = useState(() =>
    reducedMotion ? numericTarget : 0
  );

  useEffect(() => {
    if (!enabled) return undefined;

    if (reducedMotion || duration <= 0) {
      const frame = requestAnimationFrame(() => setDisplayValue(numericTarget));
      return () => cancelAnimationFrame(frame);
    }

    let frameId = 0;
    let startTime = null;
    const factor = 10 ** decimals;

    const tick = (timestamp) => {
      if (startTime === null) {
        startTime = timestamp;
      }
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      const nextValue = Math.round(numericTarget * eased * factor) / factor;

      setDisplayValue(nextValue);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(numericTarget);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [numericTarget, duration, enabled, decimals, reducedMotion]);

  return reducedMotion ? numericTarget : displayValue;
}

/**
 * Lightweight passive scroll-linked offset for subtle parallax depth.
 */
export function useParallax(speed = 0.12, maxOffset = 48) {
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") {
      return undefined;
    }

    let rafId = 0;

    const updateOffset = () => {
      rafId = 0;
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const elementCenter = rect.top + rect.height / 2;
      const raw = (viewportCenter - elementCenter) * speed;
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, raw));
      setOffset(Math.round(clamped * 10) / 10);
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateOffset);
      }
    };

    rafId = requestAnimationFrame(updateOffset);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, [speed, maxOffset, reducedMotion]);

  return [ref, reducedMotion ? 0 : offset];
}
