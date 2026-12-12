import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "elevated" | "row" | "subtle";
}

export function Card({
  variant = "elevated",
  className = "",
  ...props
}: CardProps) {
  const variantClasses = {
    elevated: "ink-card bg-light-surface-container-lowest p-gutter-lg",
    row: "ink-row bg-light-surface-container-lowest px-gutter-md py-gutter-sm",
    subtle: "ink-row bg-light-surface-container-low px-gutter-md py-gutter-sm",
  }[variant];

  return <div className={`${variantClasses} ${className}`} {...props} />;
}
