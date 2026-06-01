"use client";

type Props = {
  className?: string;
  compact?: boolean;
};

export function DemoEnvironmentBadge({ className = "", compact = false }: Props) {
  return (
    <span
      className={`adm-demo-badge ${compact ? "adm-demo-badge--compact" : ""} ${className}`.trim()}
      title="סביבת הדגמה — לא מחוברת ל-production"
      dir="ltr"
    >
      DEMO ENVIRONMENT
    </span>
  );
}
