import { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
}) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-brand text-white hover:bg-brand-dark active:bg-brand-dark",
        variant === "secondary" &&
          "border border-line bg-surface text-ink hover:border-brand/40 hover:bg-brand-soft/60",
        variant === "ghost" && "bg-transparent text-ink hover:bg-brand-soft/70",
        variant === "danger" &&
          "border border-danger/25 bg-surface text-danger hover:border-danger/50 hover:bg-danger/5",
        className,
      )}
      {...props}
    />
  );
}
