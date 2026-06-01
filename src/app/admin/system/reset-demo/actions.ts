"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/admin-auth";
import { isDemoMode, isResetDemoConfirmationValid } from "@/lib/demo-mode";
import { resetDemoDatabase } from "@/lib/reset-demo-data";
import { prisma } from "@/lib/prisma";
import type { ClearDemoDataCounts, ClearDemoDataPlan } from "@/lib/clear-demo-data";
import { getClearDemoDataPlan } from "@/lib/clear-demo-data";

export type ResetDemoActionState =
  | {
      ok: true;
      deletedAt: string;
      reseededAt: string;
      deleted: ClearDemoDataCounts;
      seedSummary: string[];
      plan: ClearDemoDataPlan;
    }
  | { ok: false; error: string };

export async function resetDemoDatabaseAction(confirmation: string): Promise<ResetDemoActionState> {
  if (!isDemoMode()) {
    return { ok: false, error: "איפוס דמו זמין רק כאשר DEMO_MODE=true" };
  }

  const me = await requireAuth();
  if (me.role !== "ADMIN") {
    return { ok: false, error: "נדרשת הרשאת מנהל מערכת" };
  }

  if (!isResetDemoConfirmationValid(confirmation)) {
    return { ok: false, error: 'יש להקליד בדיוק: "RESET DEMO DATA"' };
  }

  try {
    const result = await resetDemoDatabase(prisma);
    const plan = await getClearDemoDataPlan(prisma);

    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/balances");
    revalidatePath("/admin/reports");
    revalidatePath("/admin/system/reset-demo");

    return {
      ok: true,
      deletedAt: result.deletedAt,
      reseededAt: result.reseededAt,
      deleted: result.deleted,
      seedSummary: result.seedSummary,
      plan,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "שגיאה באיפוס הדמו";
    return { ok: false, error: message };
  }
}

export async function getResetDemoPlanAction() {
  if (!isDemoMode()) return null;
  await requireAuth();
  return getClearDemoDataPlan(prisma);
}
