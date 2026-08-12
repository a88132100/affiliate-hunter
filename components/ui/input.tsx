import { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-base text-ink outline-none transition-colors duration-200 placeholder:text-muted/80 focus:border-brand focus:ring-2 focus:ring-brand/15 sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}
