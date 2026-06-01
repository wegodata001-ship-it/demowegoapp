/** Demo-only user accounts — passwords must not be changed in DEMO_MODE. */
export const DEMO_ADMIN_EMAIL = "admin@demo.com";
export const DEMO_EMPLOYEE_EMAIL = "employee@demo.com";
export const DEMO_PROTECTED_EMAILS = [DEMO_ADMIN_EMAIL, DEMO_EMPLOYEE_EMAIL] as const;

export const RESET_DEMO_CONFIRMATION = "RESET DEMO DATA";

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true";
}

export function getDemoModePublicConfig(): { isDemoMode: boolean } {
  return { isDemoMode: isDemoMode() };
}

/** Dedicated DEMO Supabase project ref — never use production or legacy projects. */
export const DEMO_SUPABASE_PROJECT_REF = "khwwxynldoimdrnecfan";

const BLOCKED_PROJECT_REFS = [
  "qileqmeisvibtkvpigct", // legacy project — do not connect
] as const;

/** Fail fast if demo app is wired to production or a non-demo Supabase project. */
export function assertDemoDatabaseSafe(): void {
  if (!isDemoMode()) return;

  const dbUrl = (process.env.DATABASE_URL ?? "").trim();
  if (!dbUrl) {
    throw new Error("DEMO_MODE=true requires DATABASE_URL (dedicated demo Supabase project only).");
  }

  const productionUrl = (process.env.PRODUCTION_DATABASE_URL ?? "").trim();
  if (productionUrl && dbUrl === productionUrl) {
    throw new Error("DEMO_MODE: DATABASE_URL must not match PRODUCTION_DATABASE_URL.");
  }

  const urlLower = dbUrl.toLowerCase();
  if (!urlLower.includes(DEMO_SUPABASE_PROJECT_REF)) {
    throw new Error(
      `DEMO_MODE: DATABASE_URL must target Supabase project ${DEMO_SUPABASE_PROJECT_REF} only.`,
    );
  }

  for (const blocked of BLOCKED_PROJECT_REFS) {
    if (urlLower.includes(blocked)) {
      throw new Error(`DEMO_MODE: DATABASE_URL must not use blocked project ref (${blocked}).`);
    }
  }

  const blockedHosts = (process.env.DEMO_BLOCKED_DB_HOSTS ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  for (const blocked of blockedHosts) {
    if (urlLower.includes(blocked)) {
      throw new Error(`DEMO_MODE: DATABASE_URL host is blocked (${blocked}). Use the demo Supabase project only.`);
    }
  }
}

export function isDemoProtectedUser(email: string | null | undefined): boolean {
  if (!isDemoMode()) return false;
  const normalized = (email ?? "").trim().toLowerCase();
  return (DEMO_PROTECTED_EMAILS as readonly string[]).includes(normalized);
}

export function demoPermanentDeleteBlocked(): string | null {
  if (!isDemoMode()) return null;
  return "מחיקה קבועה אינה זמינה בסביבת DEMO";
}

export function demoPasswordChangeBlocked(email: string | null | undefined): string | null {
  if (!isDemoMode()) return null;
  if (!isDemoProtectedUser(email)) return null;
  return "לא ניתן לשנות סיסמה של משתמשי הדמו (admin@demo.com / employee@demo.com)";
}

export function demoOutboundMessagingBlocked(channel: "email" | "whatsapp"): string | null {
  if (!isDemoMode()) return null;
  return channel === "email"
    ? "שליחת אימייל אמיתית אינה זמינה בסביבת DEMO"
    : "שליחת WhatsApp אמיתית אינה זמינה בסביבת DEMO";
}

export function normalizeResetDemoConfirmation(input: string): string {
  return input.trim().replace(/\s+/g, " ");
}

export function isResetDemoConfirmationValid(input: string): boolean {
  return normalizeResetDemoConfirmation(input) === RESET_DEMO_CONFIRMATION;
}
