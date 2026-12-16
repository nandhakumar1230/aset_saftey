import "server-only";
import { db, auditLog } from "@/lib/db";
import { isDbConfigured } from "@/lib/db/env";
import type { Staff } from "./auth";

/**
 * Writes one entry to the audit log (who did what to which record), as the signed-in staff member. Never throws:
 * a missing log line must not undo the change it describes, so a failure is only logged on the server.
 *
 * Supports legacy `sb` argument for compatibility while modules are migrated one by one.
 */
export async function audit(
  _clientOrSb: unknown,
  staffOrActor: Staff | string,
  action: string,
  entity: string,
  entityId?: string | null,
  meta: Record<string, unknown> = {},
) {
  if (!isDbConfigured()) return;
  const actorId =
    typeof staffOrActor === "string" ? staffOrActor : staffOrActor?.id ?? null;

  try {
    await db.insert(auditLog).values({
      actor: actorId,
      action,
      entity,
      entityId: entityId ?? null,
      meta,
    });
  } catch (err) {
    console.error("[audit] not written", action, err instanceof Error ? err.message : err);
  }
}
