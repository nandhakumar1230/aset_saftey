"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ImagePlus, Search, Upload, X } from "lucide-react";
import { Button, Field, Input, Notice } from "@/components/admin/ui";
import { listImages } from "@/lib/admin/content/media";
import { MAX_LABEL, type MediaItem } from "@/lib/admin/content/files";
import { uploadFile } from "./upload";

export type PickedImage = { url: string; alt: string; width: number | null; height: number | null };

/**
 * Choose an image: from the media library, or upload a new one (it's added to the library too). The image's
 * description (alt text) is asked for before it's used.
 */
export function MediaPicker({ open, title, onPick, onClose }: { open: boolean; title: string; onPick: (img: PickedImage) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [q, setQ] = useState("");
  const [chosen, setChosen] = useState<MediaItem | null>(null);
  const [alt, setAlt] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, startLoading] = useTransition();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setChosen(null);
      setAlt("");
      setError("");
      startLoading(async () => setItems(await listImages()));
    }
    if (!open && d.open) d.close();
  }, [open]);

  const search = (v: string) => {
    setQ(v);
    startLoading(async () => setItems(await listImages(v)));
  };

  const choose = (m: MediaItem) => {
    setChosen(m);
    setAlt(m.alt ?? "");
    setError("");
  };

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file (JPG, PNG, WebP or GIF).");
      return;
    }
    setError("");
    setUploading(true);
    try {
      const item = await uploadFile(file);
      setItems((list) => [item, ...(list ?? [])]);
      choose(item);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const use = () => {
    if (!chosen) return;
    if (!alt.trim()) {
      setError("Describe the image in a few words (for people using screen readers, and for search engines).");
      return;
    }
    onPick({ url: chosen.url, alt: alt.trim(), width: chosen.width, height: chosen.height });
  };

  return (
    <dialog
      ref={ref}
      className="a-dialog a-dialog--wide"
      aria-labelledby="a-picker-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="a-dialog__head">
        <h2 id="a-picker-title">{title}</h2>
        <button type="button" className="a-icon-btn" onClick={onClose} aria-label="Close">
          <X aria-hidden="true" />
        </button>
      </div>

      <div className="a-picker__bar">
        <label className="a-search">
          <Search aria-hidden="true" />
          <span className="sr-only">Search images</span>
          <input type="search" value={q} onChange={(e) => search(e.target.value)} placeholder="Search by file name or description" />
        </label>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e) => upload(e.target.files?.[0])} />
        <Button variant="secondary" icon={<Upload aria-hidden="true" />} onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? "Uploading…" : "Upload new image"}
        </Button>
      </div>
      <p className="a-hint">JPG, PNG, WebP or GIF, up to {MAX_LABEL}. Wide images (about 1600 px) look best as covers.</p>

      <div className="a-picker__grid" aria-busy={loading}>
        {items === null ? (
          <p className="a-muted">Loading images…</p>
        ) : items.length === 0 ? (
          <div className="a-empty">
            <ImagePlus aria-hidden="true" />
            <strong>{q ? "No images match your search" : "No images in the library yet"}</strong>
            <span>Use “Upload new image” to add one.</span>
          </div>
        ) : (
          items.map((m) => (
            <button key={m.id} type="button" className="a-picker__item" aria-pressed={chosen?.id === m.id} onClick={() => choose(m)} title={m.name}>
              <img src={m.url} alt="" loading="lazy" />
              <span>{m.name}</span>
            </button>
          ))
        )}
      </div>

      {error && <Notice tone="error">{error}</Notice>}
      {chosen && (
        <div className="a-picker__chosen">
          <img src={chosen.url} alt="" />
          <Field label="Image description (alt text)" htmlFor="a-picker-alt" hint="What the image shows, in a short sentence. Example: Students in the aircraft maintenance hangar.">
            <Input id="a-picker-alt" value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} />
          </Field>
        </div>
      )}
      <div className="a-dialog__actions">
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" onClick={use} disabled={!chosen}>
          Use this image
        </Button>
      </div>
    </dialog>
  );
}
