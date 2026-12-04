// 線のアイコン（1.5px）。絵文字は使わない。

type P = { size?: number; className?: string; stroke?: string };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export function LockIcon({ size = 14, className, stroke = "var(--color-accent)" }: P) {
  return (
    <svg {...base(size)} stroke={stroke} className={className}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function ChevronIcon({ size = 16, className, stroke = "currentColor" }: P) {
  return (
    <svg {...base(size)} stroke={stroke} className={className}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}

export function CalendarIcon({ size = 18, className, stroke = "currentColor" }: P) {
  return (
    <svg {...base(size)} stroke={stroke} className={className}>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </svg>
  );
}

export function ShareIcon({ size = 18, className, stroke = "currentColor" }: P) {
  return (
    <svg {...base(size)} stroke={stroke} className={className}>
      <path d="M12 15V3.5M7.5 8 12 3.5 16.5 8" />
      <path d="M5 12v7.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V12" />
    </svg>
  );
}

export function DownloadIcon({ size = 18, className, stroke = "currentColor" }: P) {
  return (
    <svg {...base(size)} stroke={stroke} className={className}>
      <path d="M12 3.5V15M7.5 10.5 12 15l4.5-4.5" />
      <path d="M4.5 19.5h15" />
    </svg>
  );
}

export function CloseIcon({ size = 16, className, stroke = "currentColor" }: P) {
  return (
    <svg {...base(size)} stroke={stroke} className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
