import type { ButtonHTMLAttributes } from "react";

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  tone?: "primary" | "weeding" | "subjugation";
}

export function Chip({
  active = false,
  tone = "primary",
  className = "",
  type = "button",
  ...props
}: ChipProps) {
  const activeTone = {
    primary: "bg-light-primary text-light-on-primary border-light-on-surface shadow-[1px_1px_0px_#3B2B23]",
    weeding: "bg-weeding-container text-on-weeding-container border-weeding",
    subjugation: "bg-subjugation-container text-on-subjugation-container border-subjugation",
  }[tone];

  const inactiveTone = {
    primary: "bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-primary hover:text-light-on-surface",
    weeding: "bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-weeding",
    subjugation: "bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-subjugation",
  }[tone];

  return (
    <button
      type={type}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border-2 text-[12px] font-medium leading-4 cursor-pointer transition-colors duration-120 ease-out ${
        active ? activeTone : inactiveTone
      } ${className}`}
      {...props}
    />
  );
}
