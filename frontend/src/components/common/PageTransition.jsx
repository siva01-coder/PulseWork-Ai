import { cn } from "cn";

export default function PageTransition({ children, className }) {
  return (
    <div className={cn("animate-page-enter", className)}>
      {children}
    </div>
  );
}
