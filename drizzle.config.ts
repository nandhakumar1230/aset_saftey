import { defineConfig } from "drizzle-kit";

const dbUrl =
  process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("your_mysql_password")
    ? process.env.DATABASE_URL
    : undefined;

const user = process.env.DB_USER || "root";
const password = process.env.DB_PASSWORD ? `:${process.env.DB_PASSWORD}` : "";
const host = process.env.DB_HOST || "127.0.0.1";
const port = process.env.DB_PORT || "3306";
const database = process.env.DB_NAME || "aset-safety";

const computedUrl = `mysql://${user}${password}@${host}:${port}/${database}`;

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "mysql",
  dbCredentials: {
    url: dbUrl || computedUrl,
  },
});
