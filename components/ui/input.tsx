import { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "h-11 w-full rounded-full border border-line bg-white px-4 text-sm outline-none transition placeholder:text-muted focus:border-ink",
        className,
      )}
      {...props}
    />
  );
}
