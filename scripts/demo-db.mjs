import { config } from "dotenv";
import { execSync } from "node:child_process";

config({ path: ".env.local" });
config();

if (!process.env.DEMO_DATABASE_URL || !process.env.DEMO_DIRECT_URL) {
  console.error(
    "Missing DEMO_DATABASE_URL or DEMO_DIRECT_URL.\n" +
      "Add them to .env.local — see docs/DEMO_DATABASE.md",
  );
  process.exit(1);
}

const action = process.argv[2];
const commands = {
  migrate: "migrate dev",
  push: "db push",
  studio: "studio",
  generate: "generate",
};

const prismaArgs = commands[action];
if (!prismaArgs) {
  console.error("Usage: node scripts/demo-db.mjs <migrate|push|studio|generate>");
  process.exit(1);
}

execSync(`npx prisma ${prismaArgs} --schema=prisma/demo/schema.prisma`, {
  stdio: "inherit",
  env: process.env,
});
