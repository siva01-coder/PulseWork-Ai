import { cn } from "cn";
import { useCountUp, useInView } from "@/hooks/useMotion";

export default function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 1200,
  className,
}) {
  const [ref, inView] = useInView({ threshold: 0.2, once: true });
  const animatedValue = useCountUp(value, {
    duration,
    enabled: inView,
    decimals,
  });

  const formatted =
    decimals > 0
      ? animatedValue.toFixed(decimals)
      : Math.round(animatedValue).toLocaleString("en-US");

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
