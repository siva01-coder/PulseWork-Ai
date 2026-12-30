import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import { cn } from "cn";

const toneStyles = {
  success: {
    box: "border-teal-brand/25 bg-teal-soft text-[#0E6A4C]",
    icon: CheckCircle2,
    iconColor: "text-teal-brand",
  },
  error: {
    box: "border-rose-200 bg-rose-50 text-rose-800",
    icon: AlertCircle,
    iconColor: "text-rose-600",
  },
  warning: {
    box: "border-amber-200 bg-amber-50 text-amber-800",
    icon: AlertTriangle,
    iconColor: "text-amber-600",
  },
  info: {
    box: "border-violet-brand/20 bg-violet-soft text-navy-900",
    icon: Info,
    iconColor: "text-violet-brand",
  },
};

export default function StatusToast({
  tone = "info",
  title,
  message,
  action,
  onDismiss,
  className,
}) {
  const style = toneStyles[tone] || toneStyles.info;
  const Icon = style.icon;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-sm shadow-xs",
        style.box,
        className
      )}
    >
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", style.iconColor)} />

      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {message && (
          <p className={cn("leading-5", title && "mt-0.5 opacity-90")}>
            {message}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="shrink-0 rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
