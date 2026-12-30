import { cn } from "cn";

export default function SectionHeading({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  title,
  description,
  align = "left",
  theme = "light",
  className,
  titleClassName,
}) {
  const isCentered = align === "center";
  const isDark = theme === "dark";

  return (
    <div
      className={cn(
        "max-w-2xl",
        isCentered ? "mx-auto text-center" : "text-left",
        className
      )}
    >
      {eyebrow && (
        <div
          className={cn(
            "mb-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wide",
            isDark
              ? "border-white/15 bg-white/10 text-violet-200"
              : "border-violet-brand/20 bg-violet-soft text-violet-brand"
          )}
        >
          {EyebrowIcon && <EyebrowIcon className="h-3.5 w-3.5" />}
          <span>{eyebrow}</span>
        </div>
      )}

      <h2
        className={cn(
          "font-heading text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]",
          isDark ? "text-white" : "text-navy-900",
          titleClassName
        )}
      >
        {title}
      </h2>

      {description && (
        <p
          className={cn(
            "mt-4 text-base leading-7 sm:text-lg",
            isDark ? "text-slate-300" : "text-ink-secondary"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
