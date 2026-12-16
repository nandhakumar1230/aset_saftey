"use client";

import { createClient } from "@/lib/supabase/browser";
import { registerMedia } from "@/lib/admin/content/media";
import { rejectReason, storagePath, uploadType, type MediaItem } from "@/lib/admin/content/files";

/** Width and height of an image file (null for anything the browser can't decode). */
async function dimensions(file: File): Promise<{ width: number | null; height: number | null }> {
  if (!file.type.startsWith("image/")) return { width: null, height: null };
  try {
    const bmp = await createImageBitmap(file);
    const d = { width: bmp.width, height: bmp.height };
    bmp.close();
    return d;
  } catch {
    return { width: null, height: null };
  }
}

/**
 * Uploads one file straight from the browser to the public "media" bucket (as the signed-in staff member; storage
 * rules allow admins and editors), then records it in the library. Throws with a plain-language message.
 */
export async function uploadFile(file: File, alt = ""): Promise<MediaItem> {
  const reason = rejectReason(file);
  if (reason) throw new Error(reason);
  const path = storagePath(file.name);
  const { error } = await createClient().storage.from("media").upload(path, file, { contentType: uploadType(file), cacheControl: "31536000", upsert: false });
  if (error) {
    const msg = /mime|type/i.test(error.message) ? "This type of file isn't accepted." : /size|large|exceed/i.test(error.message) ? "This file is over 50 MB." : error.message;
    throw new Error(msg);
  }
  const res = await registerMedia({ path, name: file.name, alt, ...(await dimensions(file)) });
  if (!res.ok) throw new Error(res.message);
  return res.item;
}
