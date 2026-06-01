export const DEMO_FEATURE_UNAVAILABLE =
  "פיצ'ר זה אינו זמין בסביבת DEMO החדשה (hlwait). הנתונים זמינים דרך Prisma בלבד.";

export function demoUnavailable<T = never>(fallback?: T): T {
  if (fallback !== undefined) return fallback;
  throw new Error(DEMO_FEATURE_UNAVAILABLE);
}
