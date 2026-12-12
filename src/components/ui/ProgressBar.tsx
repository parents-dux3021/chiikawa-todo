interface ProgressBarProps {
  value: number;
  tone?: "primary" | "weeding" | "subjugation" | "gold";
  heightClass?: string;
  label?: string;
}

export function ProgressBar({
  value,
  tone = "primary",
  heightClass = "h-3",
  label,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const barColor = {
    primary: "bg-light-primary",
    weeding: "bg-weeding",
    subjugation: "bg-subjugation",
    gold: "bg-coin-gold",
  }[tone];

  return (
    <div
      className={`w-full ${heightClass} rounded-full bg-light-surface-container-high border-2 border-light-on-surface overflow-hidden`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className={`h-full ${barColor} transition-[width] duration-220 ease-out`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
