import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "outline" | "accent";
}

export function Badge({
  className,
  variant = "outline",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium leading-tight",
        variant === "default" &&
          "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text)]",
        variant === "outline" &&
          "border-[var(--border)] bg-transparent text-[var(--muted)]",
        variant === "accent" &&
          "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]",
        className
      )}
      {...props}
    />
  );
}
