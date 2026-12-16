import "server-only";
import { db } from "@/lib/db";

/** Legacy compatibility stub for server db client */
export async function createClient() {
  return db;
}
