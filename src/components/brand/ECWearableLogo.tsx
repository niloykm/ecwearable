import React from "react";

interface ECWearableMarkProps {
  className?: string;
  variant?: "adaptive" | "dark";
}

export function ECWearableMark({
  className = "w-7 h-7",
  variant = "adaptive",
}: ECWearableMarkProps) {
  const caseClass =
    variant === "dark" ? "fill-zinc-50" : "fill-zinc-950 dark:fill-zinc-50";
  const sheenClass =
    variant === "dark"
      ? "fill-emerald-500"
      : "fill-emerald-600 dark:fill-emerald-500";

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M10.5 2 H21.5 L20.2 4.8 H11.8 Z" className={caseClass} />
      <path d="M11.8 27.2 H20.2 L21.5 30 H10.5 Z" className={caseClass} />
      <path
        fillRule="evenodd"
        d="M11 6.5 H21 C24.6 6.5 26.5 8.4 26.5 12 V20 C26.5 23.6 24.6 25.5 21 25.5 H11 C7.4 25.5 5.5 23.6 5.5 20 V12 C5.5 8.4 7.4 6.5 11 6.5 Z M12.2 9.7 H19.8 C22.1 9.7 23.3 10.9 23.3 13.2 V18.8 C23.3 21.1 22.1 22.3 19.8 22.3 H12.2 C9.9 22.3 8.7 21.1 8.7 18.8 V13.2 C8.7 10.9 9.9 9.7 12.2 9.7 Z"
        className={caseClass}
      />
      <path d="M17.6 11.6 H21.2 L14.4 20.4 H10.8 Z" className={sheenClass} />
    </svg>
  );
}
