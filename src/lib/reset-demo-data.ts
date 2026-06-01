import type { PrismaClient } from "@prisma/client";
import { execSync } from "node:child_process";
import { clearDemoData, type ClearDemoDataResult } from "@/lib/clear-demo-data";

export type ResetDemoDataResult = ClearDemoDataResult & {
  reseededAt: string;
  seedSummary: string[];
};

/** Wipe hlwait business data and re-run prisma/seed.ts (DEMO_MODE only). */
export async function resetDemoDatabase(prisma: PrismaClient): Promise<ResetDemoDataResult> {
  const cleared = await clearDemoData(prisma);
  const out = execSync("npx tsx prisma/seed.ts", { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const seedSummary = out.trim().split("\n").filter(Boolean);

  return {
    ...cleared,
    reseededAt: new Date().toISOString(),
    seedSummary,
  };
}
