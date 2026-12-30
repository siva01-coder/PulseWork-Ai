import { cn } from "cn";
import { useInView, usePrefersReducedMotion } from "@/hooks/useMotion";

const directionOffsets = {
  up: "translate-y-6",
  down: "-translate-y-6",
  left: "translate-x-6",
  right: "-translate-x-6",
  scale: "scale-[0.96]",
  fade: "",
};

export default function Reveal({
  children,
  direction = "up",
  delay = 0,
  duration = 650,
  threshold = 0.12,
  className,
  as: Component = "div",
}) {
  const [ref, isVisible] = useInView({ threshold, once: true });
  const reducedMotion = usePrefersReducedMotion();

  if (reducedMotion) {
    return <Component className={className}>{children}</Component>;
  }

  const hiddenTransform = directionOffsets[direction] ?? directionOffsets.up;

  return (
    <Component
      ref={ref}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
      }}
      className={cn(
        "transition-[opacity,transform] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity,transform]",
        isVisible
          ? "translate-x-0 translate-y-0 scale-100 opacity-100"
          : cn("opacity-0", hiddenTransform),
        className
      )}
    >
      {children}
    </Component>
  );
}
