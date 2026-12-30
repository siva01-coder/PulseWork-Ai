import { cn } from "cn";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-hairline bg-canvas/60 px-6 py-12 text-center",
        className
      )}
    >
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-hairline bg-white text-violet-brand shadow-xs">
          <Icon className="h-5 w-5" />
        </div>
      )}

      <h3 className="font-heading text-base font-semibold text-navy-900">
        {title}
      </h3>

      {description && (
        <p className="mt-1.5 max-w-sm text-sm leading-6 text-ink-secondary">
          {description}
        </p>
      )}

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
