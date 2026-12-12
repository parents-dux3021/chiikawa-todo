import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md";
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  const variantClasses = {
    primary:
      "bg-light-primary text-light-on-primary border-2 border-light-on-surface shadow-[2px_2px_0px_#3B2B23] hover:brightness-105 disabled:opacity-50 disabled:cursor-not-allowed",
    secondary:
      "bg-light-secondary-container text-light-on-secondary-container border-2 border-light-on-surface shadow-[2px_2px_0px_#3B2B23] hover:brightness-105 disabled:opacity-50 disabled:cursor-not-allowed",
    outline:
      "bg-light-surface-container-lowest text-light-on-surface border-2 border-light-on-surface hover:bg-light-surface-container-low disabled:opacity-50 disabled:cursor-not-allowed",
    ghost:
      "bg-transparent text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low",
  }[variant];

  const sizeClasses = {
    sm: "px-3 py-1.5 text-[13px] leading-[18px] rounded-[8px]",
    md: "px-4 py-2 text-[14px] leading-[20px] rounded-[10px]",
  }[size];

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-1.5 font-semibold cursor-pointer ink-press ${variantClasses} ${sizeClasses} ${className}`}
      {...props}
    />
  );
}
