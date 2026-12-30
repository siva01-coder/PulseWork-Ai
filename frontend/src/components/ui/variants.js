import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all duration-200 outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-navy-900 text-white shadow-sm hover:bg-navy-800 hover:-translate-y-0.5",
        brand:
          "bg-violet-brand text-white shadow-[0_10px_24px_-8px_rgba(118,87,232,0.55)] hover:bg-violet-brand-hover hover:-translate-y-0.5",
        teal:
          "bg-teal-brand text-white shadow-[0_10px_24px_-8px_rgba(25,167,122,0.45)] hover:bg-[#15936B] hover:-translate-y-0.5",
        outline:
          "border-hairline bg-white text-ink shadow-xs hover:border-navy-900/20 hover:bg-canvas",
        "outline-light":
          "border-white/20 bg-white/10 text-white backdrop-blur-md hover:border-white/35 hover:bg-white/15",
        secondary:
          "bg-canvas-muted text-ink hover:bg-[#E4E8F2]",
        ghost:
          "text-ink-secondary hover:bg-canvas-muted hover:text-ink",
        "ghost-light":
          "text-slate-300 hover:bg-white/10 hover:text-white",
        destructive:
          "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 focus-visible:border-rose-400 focus-visible:ring-rose-500/20",
        link: "text-violet-brand underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 gap-2 px-4",
        xs: "h-7 gap-1 rounded-lg px-2.5 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8.5 gap-1.5 rounded-lg px-3 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-11 gap-2 px-5 text-sm",
        xl: "h-12 gap-2.5 rounded-2xl px-6 text-base",
        icon: "size-10",
        "icon-xs": "size-7 rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8.5 rounded-lg",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export const badgeVariants = cva(
  "group/badge inline-flex w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/35 [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        default: "border-transparent bg-navy-900 text-white",
        brand: "border-violet-brand/20 bg-violet-soft text-violet-brand",
        teal: "border-teal-brand/20 bg-teal-soft text-[#0E7C59]",
        amber: "border-amber-500/25 bg-amber-50 text-amber-700",
        rose: "border-rose-500/25 bg-rose-50 text-rose-700",
        sky: "border-sky-500/25 bg-sky-50 text-sky-700",
        navy: "border-white/15 bg-white/10 text-white backdrop-blur-sm",
        secondary: "border-transparent bg-canvas-muted text-ink-secondary",
        destructive: "border-rose-200 bg-rose-50 text-rose-700",
        outline: "border-hairline bg-white text-ink",
        ghost: "border-transparent text-ink-secondary hover:bg-canvas-muted",
        link: "border-transparent text-violet-brand underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export const cardVariants = cva(
  "group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-2xl text-sm transition-all duration-300 [--card-spacing:--spacing(5)] has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:[--card-spacing:--spacing(4)] data-[size=lg]:[--card-spacing:--spacing(6)]",
  {
    variants: {
      variant: {
        default:
          "border border-hairline bg-white text-ink shadow-[var(--shadow-card)] py-(--card-spacing)",
        interactive:
          "border border-hairline bg-white text-ink shadow-[var(--shadow-card)] py-(--card-spacing) hover:-translate-y-1 hover:border-violet-brand/30 hover:shadow-[var(--shadow-elevated)]",
        subtle:
          "border border-hairline bg-canvas text-ink py-(--card-spacing)",
        navy:
          "border border-white/10 bg-navy-900 text-white shadow-[var(--shadow-elevated)] py-(--card-spacing)",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);
