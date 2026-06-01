import { PrismaClient } from "@prisma-demo/client";

const globalForDemo = globalThis as unknown as { demoPrisma?: PrismaClient };

/**
 * Prisma client for the WEGO DEMO database only.
 * Throws if DEMO_DATABASE_URL is not configured — production must never use this client.
 */
export function getDemoPrisma(): PrismaClient {
  if (!process.env.DEMO_DATABASE_URL) {
    throw new Error(
      "DEMO_DATABASE_URL is not set. The demo database client must not fall back to production DATABASE_URL.",
    );
  }

  if (!globalForDemo.demoPrisma) {
    globalForDemo.demoPrisma = new PrismaClient();
  }

  return globalForDemo.demoPrisma;
}
