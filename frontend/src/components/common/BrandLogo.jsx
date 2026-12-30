import { cn } from "cn";

const sizeMap = {
  sm: { box: "h-8 w-8 rounded-lg", title: "text-base", sub: "text-[10px]" },
  md: { box: "h-9 w-9 rounded-xl", title: "text-lg", sub: "text-[11px]" },
  lg: { box: "h-11 w-11 rounded-2xl", title: "text-xl", sub: "text-xs" },
};

export default function BrandLogo({
  tone = "dark",
  size = "md",
  showWordmark = true,
  subtitle,
  className,
}) {
  const dims = sizeMap[size] || sizeMap.md;
  const isLight = tone === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "relative flex shrink-0 items-center justify-center bg-navy-950 shadow-sm ring-1",
          isLight ? "ring-white/15" : "ring-navy-900/10",
          dims.box
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 36 36" className="h-[62%] w-[62%]" fill="none">
          <path
            d="M8 26V10M8 10H17.5C20.5376 10 23 12.4624 23 15.5V15.5C23 18.5376 20.5376 21 17.5 21H12.5"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 26L21 20.5L24.5 23.5L29 16"
            stroke="#19A77A"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="29" cy="11.5" r="2.6" fill="#7657E8" />
        </svg>
      </span>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-heading font-bold tracking-tight",
              dims.title,
              isLight ? "text-white" : "text-navy-900"
            )}
          >
            Intern<span className="text-violet-brand">Track</span>
          </span>
          {subtitle && (
            <span
              className={cn(
                "mt-0.5 font-medium tracking-wide",
                dims.sub,
                isLight ? "text-slate-400" : "text-ink-secondary"
              )}
            >
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
