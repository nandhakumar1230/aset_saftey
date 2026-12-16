import "server-only";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import { createPool, type Pool } from "mysql2/promise";
import * as schema from "./schema";
import { getDbConfig, isDbConfigured } from "./env";

const globalForDb = globalThis as unknown as {
  pool: Pool | undefined;
  db: MySql2Database<typeof schema> | undefined;
};

export function getPool(): Pool {
  if (!isDbConfigured()) {
    throw new Error(
      "Database is not configured. Please set DATABASE_URL or DB_HOST/DB_NAME/DB_USER in your environment variables.",
    );
  }
  if (!globalForDb.pool) {
    const config = getDbConfig();
    globalForDb.pool = createPool({
      ...config,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 10000,
    });
  }
  return globalForDb.pool;
}

export function getDb(): MySql2Database<typeof schema> {
  if (!globalForDb.db) {
    globalForDb.db = drizzle(getPool(), { schema, mode: "default" });
  }
  return globalForDb.db;
}

/**
 * Lazy proxy to drizzle db instance.
 * Allows importing `db` across server files without triggering premature database connections during Next.js build time.
 */
export const db: MySql2Database<typeof schema> = new Proxy(
  {} as MySql2Database<typeof schema>,
  {
    get(_target, prop: keyof MySql2Database<typeof schema>) {
      const client = getDb();
      return client[prop];
    },
  },
);

export * from "./schema";

/**
 * Formats a Date, timestamp, or ISO string into MySQL-compatible DATETIME(3) format 'YYYY-MM-DD HH:MM:SS.sss' in UTC.
 */
export function toMySqlDateTime(d?: Date | string | number | null): string {
  if (!d) return new Date().toISOString().slice(0, 23).replace("T", " ");
  const date = typeof d === "object" && d instanceof Date ? d : new Date(d);
  if (isNaN(date.getTime())) return new Date().toISOString().slice(0, 23).replace("T", " ");
  return date.toISOString().slice(0, 23).replace("T", " ");
}

export const nowMySql = () => toMySqlDateTime();
