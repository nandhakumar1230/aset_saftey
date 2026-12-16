import "server-only";
import { db } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";

export const serviceConfigured = isDbConfigured;

/** Legacy compatibility stub for privileged service client */
export function serviceClient() {
  return db;
}
