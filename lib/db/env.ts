/** MySQL & Database settings (see .env.example). */

export const DB_HOST = process.env.DB_HOST ?? "localhost";
export const DB_PORT = Number(process.env.DB_PORT || 3306);
export const DB_USER = process.env.DB_USER ?? "root";
export const DB_PASSWORD = process.env.DB_PASSWORD ?? "";
export const DB_NAME = process.env.DB_NAME ?? "aset_college";
export const DATABASE_URL = process.env.DATABASE_URL ?? "";

export const JWT_SECRET = process.env.JWT_SECRET || process.env.SUPABASE_SECRET_KEY || "aset-secret-jwt-key-replace-in-production-min-32-chars";
export const AUTH_COOKIE = "aset_staff_session";

/** Checks if database credentials are provided. */
export const isDbConfigured = () =>
  Boolean(
    (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("your_mysql_password")) ||
      (process.env.DB_HOST && process.env.DB_NAME && process.env.DB_USER)
  );

/** Legacy alias to keep existing setup guard components functioning cleanly. */
export const supabaseConfigured = isDbConfigured;
export const serviceConfigured = isDbConfigured;

export function getDbConfig() {
  if (DATABASE_URL && !DATABASE_URL.includes("your_mysql_password")) {
    return { uri: DATABASE_URL };
  }
  return {
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
  };
}
