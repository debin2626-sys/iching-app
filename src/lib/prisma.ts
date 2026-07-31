import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const connectionString = process.env.DATABASE_URL!;

// Neon suspends its compute only after ~5 minutes with NO open connections.
// A long-lived idle pool therefore keeps the database awake 24/7 and burns
// the entire monthly compute quota (see incident 2026-07-30).
// Keep the pool small and drop idle sockets quickly so the compute can sleep.
const pool = new pg.Pool({
  connectionString,
  max: 5,
  idleTimeoutMillis: 10000,
  allowExitOnIdle: true,
});

const adapter = new PrismaPg(pool);

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
