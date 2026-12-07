import { defineConfig } from "prisma/config";

try {
  // Load local .env when available; in Vercel/CI env vars are injected directly
  // and dotenv is not listed in package.json for strict pnpm installs.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  require("dotenv/config");
} catch {
  // Ignore when dotenv is unavailable
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  engine: "classic",
  datasource: {
    url: process.env.DATABASE_URL ?? "",
    ...(process.env.DIRECT_URL ? { directUrl: process.env.DIRECT_URL } : {}),
  },
});
