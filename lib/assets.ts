import fs from "node:fs";
import path from "node:path";

// Image slots. Every image on the site is referenced by a slot name, e.g. img("home-hero-campus").
// public/assets/img/<slot>.svg holds a generated, labelled placeholder (see ASSETS.md for sizes).
// Drop a real file named <slot>.jpg / .png / .webp / .avif / .gif next to it and it is used instead.
const DIR = path.join(process.cwd(), "public", "assets", "img");
const REAL_EXT = ["webp", "avif", "jpg", "jpeg", "png", "gif"];
const cache = new Map<string, string>();

export function img(slot: string): string {
  let url = cache.get(slot);
  if (!url) {
    const ext = REAL_EXT.find((e) => fs.existsSync(path.join(DIR, `${slot}.${e}`))) ?? "svg";
    url = `/assets/img/${slot}.${ext}`;
    // Development re-checks the disk each time, so swapping a placeholder for a real file shows at once.
    if (process.env.NODE_ENV === "production") cache.set(slot, url);
  }
  return url;
}

/** Partner/MoU logo slots use the same lookup; their placeholders are generated wordmarks. */
export const logo = img;
