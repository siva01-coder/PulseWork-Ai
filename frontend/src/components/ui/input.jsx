import { Input as InputPrimitive } from "@base-ui/react/input";
import { cn } from "cn";

function Input({ className, type, ...props }) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-xl border border-hairline bg-white px-3.5 py-2 text-sm text-ink transition-all outline-none placeholder:text-ink-muted hover:border-navy-900/20 focus-visible:border-violet-brand focus-visible:ring-3 focus-visible:ring-violet-brand/15 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-canvas disabled:opacity-60 aria-invalid:border-rose-500 aria-invalid:ring-3 aria-invalid:ring-rose-500/15",
        className
      )}
      {...props}
    />
  );
}

export { Input };
