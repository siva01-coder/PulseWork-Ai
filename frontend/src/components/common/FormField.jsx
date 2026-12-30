import { AlertCircle } from "lucide-react";
import { cn } from "cn";

export function FormField({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  children,
  className,
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="block text-sm font-semibold text-ink"
        >
          {label}
          {required && (
            <span className="ml-1 text-violet-brand" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      {children}

      {hint && !error && (
        <p className="text-xs text-ink-secondary">{hint}</p>
      )}

      {error && (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-rose-600"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

const baseFieldClass =
  "w-full rounded-xl border border-hairline bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink-muted hover:border-navy-900/20 focus:border-violet-brand focus:ring-3 focus:ring-violet-brand/15 disabled:cursor-not-allowed disabled:bg-canvas disabled:opacity-60";

export function TextInput({
  className,
  icon: Icon,
  trailing,
  hasError = false,
  ...props
}) {
  return (
    <div className="relative">
      {Icon && (
        <Icon
          className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-muted"
          aria-hidden="true"
        />
      )}
      <input
        aria-invalid={hasError || undefined}
        className={cn(
          baseFieldClass,
          "h-11",
          Icon && "pl-10",
          trailing && "pr-11",
          hasError && "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15",
          className
        )}
        {...props}
      />
      {trailing && (
        <div className="absolute top-1/2 right-2.5 -translate-y-1/2">
          {trailing}
        </div>
      )}
    </div>
  );
}

export function TextArea({ className, hasError = false, rows = 4, ...props }) {
  return (
    <textarea
      rows={rows}
      aria-invalid={hasError || undefined}
      className={cn(
        baseFieldClass,
        "min-h-[104px] resize-y py-3",
        hasError && "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15",
        className
      )}
      {...props}
    />
  );
}

export function SelectInput({ className, hasError = false, children, ...props }) {
  return (
    <select
      aria-invalid={hasError || undefined}
      className={cn(
        baseFieldClass,
        "h-11 cursor-pointer",
        hasError && "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
