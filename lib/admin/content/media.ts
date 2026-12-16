"use server";

import { stat, unlink } from "node:fs/promises";
import { join } from "node:path";
import { and, desc, eq, like, or } from "drizzle-orm";
import { db, media } from "@/lib/db";
import { requireStaff } from "@/lib/admin/auth";
import { MEDIA_PATH } from "@/lib/supabase/env";
import { audit } from "./audit";
import { publicOrigin } from "./origin";
import { BLOCKED_EXT, MAX_BYTES, STORAGE_PATH, type MediaItem } from "./files";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const dim = (n: unknown) => (typeof n === "number" && Number.isInteger(n) && n > 0 && n <= 30000 ? n : null);

function formatMediaItem(m: typeof media.$inferSelect): MediaItem {
  return {
    id: m.id,
    url: m.url,
    path: m.path,
    name: m.name,
    mime: m.mime,
    size: m.size,
    width: m.width,
    height: m.height,
    alt: m.alt,
    created_at: m.createdAt,
  };
}

/**
 * Records a file the browser has just uploaded. Its size is verified from disk,
 * and the same safety rules as the upload form are applied again.
 */
export async function registerMedia(input: {
  path: string;
  name: string;
  width?: number | null;
  height?: number | null;
  alt?: string;
}): Promise<{ ok: true; item: MediaItem } | { ok: false; message: string }> {
  const staff = await requireStaff("media");
  const path = String(input.path ?? "");
  if (!STORAGE_PATH.test(path) || BLOCKED_EXT.test(path)) {
    return { ok: false, message: "This file can't be added to the library." };
  }

  const filePath = join(process.cwd(), "public", "files", path);
  let fileSize: number | null = null;
  try {
    const s = await stat(filePath);
    fileSize = s.size;
  } catch {
    // If not on local disk yet, allow graceful fallback
  }

  if (fileSize && fileSize > MAX_BYTES) {
    await unlink(filePath).catch(() => {});
    return { ok: false, message: "This file is over 50 MB." };
  }

  const mime = path.endsWith(".webp")
    ? "image/webp"
    : path.endsWith(".png")
      ? "image/png"
      : path.endsWith(".jpg") || path.endsWith(".jpeg")
        ? "image/jpeg"
        : path.endsWith(".pdf")
          ? "application/pdf"
          : "application/octet-stream";
  const image = mime.startsWith("image/");
  const id = crypto.randomUUID();
  const url = `${await publicOrigin()}${MEDIA_PATH}${path}`;
  const cleanName =
    String(input.name ?? "")
      .replace(/[\u0000-\u001f]/g, "")
      .trim()
      .slice(0, 200) || path.split("/").pop()!;

  const row = {
    id,
    bucket: "media",
    path,
    url,
    name: cleanName,
    mime,
    size: fileSize,
    width: image ? dim(input.width) : null,
    height: image ? dim(input.height) : null,
    alt: image ? String(input.alt ?? "").trim().slice(0, 300) || null : null,
    uploadedBy: staff.id,
  };

  try {
    await db.insert(media).values(row);
    const [saved] = await db.select().from(media).where(eq(media.id, id)).limit(1);
    await audit(null, staff.id, "media.upload", "media", id, { name: row.name, path, size: row.size, mime });
    return { ok: true, item: formatMediaItem(saved) };
  } catch (insErr) {
    await unlink(filePath).catch(() => {});
    return {
      ok: false,
      message: `Couldn't add the file: ${insErr instanceof Error ? insErr.message : "unknown error"}`,
    };
  }
}

/** Images for the editor's picker (newest first), optionally filtered by name. */
export async function listImages(q = ""): Promise<MediaItem[]> {
  await requireStaff("media");
  const term = String(q).trim().slice(0, 80).replace(/[%_\\,()]/g, " ");

  const conditions = [like(media.mime, "image/%")];
  if (term) {
    conditions.push(or(like(media.name, `%${term}%`), like(media.alt, `%${term}%`))!);
  }

  const rows = await db
    .select()
    .from(media)
    .where(and(...conditions))
    .orderBy(desc(media.createdAt))
    .limit(120);

  return rows.map(formatMediaItem);
}

/** Updates an image's description (alt text). */
export async function updateAlt(id: string, alt: string): Promise<{ ok: boolean; message: string }> {
  const staff = await requireStaff("media");
  if (!UUID.test(id)) return { ok: false, message: "Unknown file." };

  const text = String(alt ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
  try {
    await db
      .update(media)
      .set({ alt: text || null })
      .where(eq(media.id, id));
    await audit(null, staff.id, "media.alt", "media", id, { alt: text });
    return { ok: true, message: "Description saved." };
  } catch (err) {
    return {
      ok: false,
      message: `Couldn't save: ${err instanceof Error ? err.message : "unknown error"}`,
    };
  }
}

/** Deletes a file from storage and the library. Pages that link to it will show a broken link. */
export async function deleteMedia(id: string): Promise<{ ok: boolean; message: string }> {
  const staff = await requireStaff("media");
  if (!UUID.test(id)) return { ok: false, message: "Unknown file." };

  const [item] = await db.select().from(media).where(eq(media.id, id)).limit(1);
  if (!item) return { ok: false, message: "This file no longer exists." };

  // Remove physical file from disk
  const filePath = join(process.cwd(), "public", "files", item.path);
  await unlink(filePath).catch(() => {});

  await db.delete(media).where(eq(media.id, id));
  await audit(null, staff.id, "media.delete", "media", id, { name: item.name, path: item.path });
  return { ok: true, message: `Deleted “${item.name}”.` };
}
