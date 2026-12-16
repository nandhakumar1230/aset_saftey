import "server-only";

/**
 * Files sent with the website's forms (passport photos, résumés), checked on the server before they are stored:
 * the extension must be one the field accepts, the content must really be that kind of file (its first bytes),
 * and it must be within the size limit. Images: JPG, PNG or WebP. Documents: PDF, DOC or DOCX. At most 5 MB.
 */
export const MAX_UPLOAD_MB = 5;

const KINDS: Record<string, { type: string; magic: (b: Uint8Array) => boolean }> = {
  ".jpg": { type: "image/jpeg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  ".jpeg": { type: "image/jpeg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  ".png": { type: "image/png", magic: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
  ".webp": { type: "image/webp", magic: (b) => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WEBP" },
  ".pdf": { type: "application/pdf", magic: (b) => ascii(b, 0, 5) === "%PDF-" },
  ".doc": { type: "application/msword", magic: (b) => b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0 },
  ".docx": {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    magic: (b) => b[0] === 0x50 && b[1] === 0x4b && b[2] === 0x03 && b[3] === 0x04,
  },
};

const ascii = (b: Uint8Array, from: number, to: number) => String.fromCharCode(...b.subarray(from, to));
const extOf = (name: string) => {
  const i = name.lastIndexOf(".");
  return i < 0 ? "" : name.slice(i).toLowerCase();
};

export type CheckedFile = { file: File; ext: string; type: string };

/**
 * Checks one uploaded file against the field's accept list (".jpg,.png,…") and size limit. Returns the file with
 * its real content type, or the message to show the visitor.
 */
export async function checkUpload(file: File, accept: string | undefined, maxMB = MAX_UPLOAD_MB): Promise<CheckedFile | { error: string }> {
  const ext = extOf(file.name);
  const allowed = (accept ?? Object.keys(KINDS).join(",")).split(",").filter((e) => e in KINDS);
  const kind = KINDS[ext];
  const what = allowed.some((e) => e === ".pdf" || e === ".doc" || e === ".docx")
    ? "a PDF, Word (DOC, DOCX), JPG, PNG or WebP file"
    : "a JPG, PNG or WebP image";
  if (!kind || !allowed.includes(ext)) return { error: `Attach ${what}.` };
  const limit = Math.min(maxMB, MAX_UPLOAD_MB);
  if (file.size > limit * 1024 * 1024) return { error: `This file is over ${limit} MB. Please attach a smaller one.` };
  if (file.size === 0) return { error: "This file is empty. Please attach it again." };
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  if (!kind.magic(head)) return { error: `This file doesn't look like a real ${ext.slice(1).toUpperCase()} file. Please attach ${what}.` };
  return { file, ext, type: kind.type };
}

/** A storage-safe file name: lower case letters, digits and dashes, keeping the extension. */
export function safeName(name: string, ext: string) {
  const base = name
    .slice(0, name.length - ext.length)
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/[-_.]{2,}/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .toLowerCase()
    .slice(0, 60);
  return `${base || "file"}${ext === ".jpeg" ? ".jpg" : ext}`;
}
