import type { PrismaClient } from "@prisma/client";
import { runDemoSeed } from "../../prisma/seed-demo";
import { clearDemoData, type ClearDemoDataResult } from "@/lib/clear-demo-data";

export type ResetDemoDataResult = ClearDemoDataResult & {
  reseededAt: string;
  seedSummary: string[];
};

/** Wipe business data and restore original demo seed (DEMO_MODE only). */
export async function resetDemoDatabase(prisma: PrismaClient): Promise<ResetDemoDataResult> {
  const cleared = await clearDemoData(prisma);
  const seedSummary = await runDemoSeed(prisma, { skipWipe: true });

  return {
    ...cleared,
    reseededAt: new Date().toISOString(),
    seedSummary,
  };
}
