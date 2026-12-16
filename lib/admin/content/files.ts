/*
 * Upload rules for the media library, shared by the browser (checks before uploading) and the server (checks
 * again before recording a file). The database applies the same rules to the storage bucket
 * (supabase/migrations/20261031001000_blog_media.sql).
 */

export const MAX_BYTES = 50 * 1024 * 1024;
export const MAX_LABEL = "50 MB";

/** Files a browser would run as a web page or program: never accepted (the bucket is public). */
export const BLOCKED_EXT = /\.(html?|xhtml|xht|shtml|svgz?|xml|xsl|js|mjs|cjs|jsx|ts|php\d?|phtml|asp|aspx|jsp|cgi|pl|py|sh|bat|cmd|exe|msi|dll|com|scr|jar|wasm|swf|hta)$/i;

/** Types the bucket serves as themselves; anything else is stored as a plain download. */
export const SERVED_TYPES = new Set([
  "image/jpeg", "image/png", "image/gif", "image/webp", "image/avif", "image/heic", "image/heif", "image/bmp", "image/tiff", "image/x-icon", "image/vnd.microsoft.icon",
  "video/mp4", "video/webm", "video/quicktime", "video/x-msvideo", "video/x-matroska", "video/mpeg", "video/3gpp",
  "audio/mpeg", "audio/mp4", "audio/wav", "audio/x-wav", "audio/ogg", "audio/webm", "audio/aac", "audio/x-m4a",
  "application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.oasis.opendocument.text", "application/vnd.oasis.opendocument.spreadsheet", "application/vnd.oasis.opendocument.presentation",
  "application/rtf", "text/plain", "text/csv", "application/zip", "application/x-zip-compressed", "application/x-rar-compressed", "application/vnd.rar", "application/x-7z-compressed",
  "application/epub+zip", "application/octet-stream",
]);

export const uploadType = (file: { type: string }) => (SERVED_TYPES.has(file.type) ? file.type : "application/octet-stream");

/** Why a file can't be uploaded, in plain words, or null if it can. */
export function rejectReason(file: { name: string; size: number }) {
  if (BLOCKED_EXT.test(file.name)) return "This type of file (web pages, SVG and program files) can't be uploaded, for the site's safety.";
  if (file.size > MAX_BYTES) return `This file is over ${MAX_LABEL}. Make it smaller (for example, compress the video or PDF) and try again.`;
  if (file.size === 0) return "This file is empty.";
  return null;
}

/** Storage address: <yyyy>/<mm>/<safe-name>-<random>.<ext> in the "media" bucket. */
export function storagePath(fileName: string, now = new Date()) {
  const dot = fileName.lastIndexOf(".");
  const ext = dot > 0 ? fileName.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 10) : "";
  const base =
    (dot > 0 ? fileName.slice(0, dot) : fileName)
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "file";
  const rand = Math.random().toString(36).slice(2, 8);
  const ym = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  return `${ym}/${base}-${rand}${ext ? `.${ext}` : ""}`;
}

export const STORAGE_PATH = /^\d{4}\/\d{2}\/[a-z0-9][a-z0-9-]*(\.[a-z0-9]{1,10})?$/;

export type Kind = "image" | "video" | "audio" | "pdf" | "document" | "spreadsheet" | "presentation" | "archive" | "other";

export const KINDS: { value: Kind; label: string }[] = [
  { value: "image", label: "Images" },
  { value: "pdf", label: "PDFs" },
  { value: "document", label: "Documents" },
  { value: "spreadsheet", label: "Spreadsheets" },
  { value: "presentation", label: "Presentations" },
  { value: "video", label: "Videos" },
  { value: "audio", label: "Audio" },
  { value: "archive", label: "Archives" },
  { value: "other", label: "Other" },
];

export function kindOf(mime: string | null, name: string): Kind {
  const m = mime ?? "";
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (m.startsWith("image/")) return "image";
  if (m.startsWith("video/")) return "video";
  if (m.startsWith("audio/")) return "audio";
  if (m === "application/pdf" || ext === "pdf") return "pdf";
  if (/spreadsheet|excel|csv/.test(m) || ["xls", "xlsx", "csv", "ods"].includes(ext)) return "spreadsheet";
  if (/presentation|powerpoint/.test(m) || ["ppt", "pptx", "odp"].includes(ext)) return "presentation";
  if (/word|opendocument\.text|rtf|text\/plain/.test(m) || ["doc", "docx", "odt", "rtf", "txt"].includes(ext)) return "document";
  if (/zip|rar|7z/.test(m) || ["zip", "rar", "7z"].includes(ext)) return "archive";
  return "other";
}

export function fmtBytes(n: number | null | undefined) {
  if (n == null) return "–";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(n < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

/** A media library row as the admin screens use it. */
export type MediaItem = { id: string; url: string; path: string; name: string; mime: string | null; size: number | null; width: number | null; height: number | null; alt: string | null; created_at: string };
