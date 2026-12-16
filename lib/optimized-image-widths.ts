import widths from "./optimized-image-widths.json";

/** Intrinsic width of an optimized source, with a fallback for unchanged images. */
export function optimizedImageWidth(src: string, fallback: number): number {
  return (widths as Record<string, number>)[src] ?? fallback;
}
