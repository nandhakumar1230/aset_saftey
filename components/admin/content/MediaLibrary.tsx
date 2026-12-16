"use client";

import { useMemo, useRef, useState, useTransition, type DragEvent } from "react";
import Link from "next/link";
import { Check, CloudUpload, Copy, ExternalLink, File, FileArchive, FileSpreadsheet, FileText, Film, ImageOff, Music, Pencil, Presentation, Search, Trash2, type LucideIcon } from "lucide-react";
import { Button, Empty, Input, Notice } from "@/components/admin/ui";
import { deleteMedia, updateAlt } from "@/lib/admin/content/media";
import { KINDS, MAX_LABEL, fmtBytes, kindOf, rejectReason, type Kind, type MediaItem } from "@/lib/admin/content/files";
import { ConfirmDialog } from "./ConfirmDialog";
import { uploadFile } from "./upload";

const ICONS: Record<Kind, LucideIcon> = { image: File, video: Film, audio: Music, pdf: FileText, document: FileText, spreadsheet: FileSpreadsheet, presentation: Presentation, archive: FileArchive, other: File };
const KIND_LABEL: Record<Kind, string> = { image: "Image", video: "Video", audio: "Audio", pdf: "PDF", document: "Document", spreadsheet: "Spreadsheet", presentation: "Presentation", archive: "Archive", other: "File" };
const PAGE = 48;
const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

type Job = { key: string; name: string; state: "waiting" | "uploading" | "done" | "error"; message?: string };
type Used = Record<string, { id: string; title: string }[]>;

function MediaCard({ item, used, onDelete, onAlt }: { item: MediaItem; used?: { id: string; title: string }[]; onDelete: (m: MediaItem) => void; onAlt: (m: MediaItem, alt: string) => Promise<boolean> }) {
  const kind = kindOf(item.mime, item.name);
  const Icon = ICONS[kind];
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [alt, setAlt] = useState(item.alt ?? "");
  const [saving, setSaving] = useState(false);
  const [broken, setBroken] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.url);
    } catch {
      window.prompt("Copy this link:", item.url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <li className="a-media">
      <a className="a-media__thumb" href={item.url} target="_blank" rel="noopener" aria-label={`Open ${item.name} in a new tab`}>
        {kind === "image" && !broken ? (
          <img src={item.url} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} />
        ) : (
          <span className={`a-media__icon a-media__icon--${kind}`}>
            {broken ? <ImageOff aria-hidden="true" /> : <Icon aria-hidden="true" />}
            <span>{item.name.split(".").pop()?.toUpperCase().slice(0, 5)}</span>
          </span>
        )}
      </a>
      <div className="a-media__body">
        <p className="a-media__name" title={item.name}>
          {item.name}
        </p>
        <p className="a-media__meta">
          {KIND_LABEL[kind]} · {fmtBytes(item.size)}
          {item.width && item.height ? ` · ${item.width}×${item.height}` : ""} · {day(item.created_at)}
        </p>
        {used && (
          <p className="a-media__used">
            Used in{" "}
            {used.map((u, i) => (
              <span key={u.id}>
                {i > 0 && ", "}
                <Link href={`/blog/${u.id}`}>{u.title}</Link>
              </span>
            ))}
          </p>
        )}
        {kind === "image" &&
          (editing ? (
            <form
              className="a-media__alt"
              onSubmit={async (e) => {
                e.preventDefault();
                setSaving(true);
                if (await onAlt(item, alt)) setEditing(false);
                setSaving(false);
              }}
            >
              <label className="sr-only" htmlFor={`alt-${item.id}`}>
                Image description for {item.name}
              </label>
              <Input id={`alt-${item.id}`} value={alt} maxLength={300} autoFocus onChange={(e) => setAlt(e.target.value)} placeholder="What the image shows" />
              <Button size="sm" variant="primary" type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => {
                  setAlt(item.alt ?? "");
                  setEditing(false);
                }}>
                Cancel
              </Button>
            </form>
          ) : (
            <p className={item.alt ? "a-media__alttext" : "a-media__alttext a-media__alttext--missing"}>{item.alt ? `“${item.alt}”` : "No description yet"}</p>
          ))}
      </div>
      <div className="a-media__actions">
        <Button size="sm" icon={copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />} onClick={copy} aria-live="polite">
          {copied ? "Copied" : "Copy link"}
        </Button>
        {kind === "image" && !editing && (
          <Button size="sm" variant="ghost" icon={<Pencil aria-hidden="true" />} onClick={() => setEditing(true)}>
            Description<span className="sr-only"> for {item.name}</span>
          </Button>
        )}
        <a className="a-btn a-btn--sm a-btn--ghost" href={item.url} target="_blank" rel="noopener">
          <ExternalLink aria-hidden="true" />
          Open<span className="sr-only"> {item.name}</span>
        </a>
        <Button size="sm" variant="ghost" className="a-media__delete" icon={<Trash2 aria-hidden="true" />} onClick={() => onDelete(item)}>
          Delete<span className="sr-only"> {item.name}</span>
        </Button>
      </div>
    </li>
  );
}

/** The media library: drop files to upload, find them by name or type, copy links, describe images, delete. */
export function MediaLibrary({ initial, usage }: { initial: MediaItem[]; usage: Used }) {
  const [items, setItems] = useState(initial);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<Kind | "">("");
  const [limit, setLimit] = useState(PAGE);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [over, setOver] = useState(false);
  const [toDelete, setToDelete] = useState<MediaItem | null>(null);
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [deleting, startDelete] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  const counts = useMemo(() => {
    const c: Partial<Record<Kind, number>> = {};
    for (const m of items) c[kindOf(m.mime, m.name)] = (c[kindOf(m.mime, m.name)] ?? 0) + 1;
    return c;
  }, [items]);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return items.filter((m) => (!kind || kindOf(m.mime, m.name) === kind) && (!t || m.name.toLowerCase().includes(t) || (m.alt ?? "").toLowerCase().includes(t)));
  }, [items, q, kind]);

  async function upload(files: File[]) {
    if (!files.length) return;
    setMsg(null);
    const batch: Job[] = files.map((f, i) => ({ key: `${Date.now()}-${i}-${f.name}`, name: f.name, state: "waiting" }));
    setJobs((j) => [...batch, ...j.filter((x) => x.state !== "done")]);
    const update = (key: string, patch: Partial<Job>) => setJobs((j) => j.map((x) => (x.key === key ? { ...x, ...patch } : x)));
    // Three at a time.
    let next = 0;
    const worker = async () => {
      while (next < files.length) {
        const i = next++;
        const file = files[i];
        const job = batch[i];
        const reason = rejectReason(file);
        if (reason) {
          update(job.key, { state: "error", message: reason });
          continue;
        }
        update(job.key, { state: "uploading" });
        try {
          const item = await uploadFile(file);
          setItems((list) => [item, ...list]);
          update(job.key, { state: "done" });
        } catch (e) {
          update(job.key, { state: "error", message: e instanceof Error ? e.message : "The upload failed." });
        }
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    if (input.current) input.current.value = "";
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    upload([...e.dataTransfer.files]);
  };

  const saveAlt = async (m: MediaItem, alt: string) => {
    const res = await updateAlt(m.id, alt);
    if (res.ok) setItems((list) => list.map((x) => (x.id === m.id ? { ...x, alt: alt.trim() || null } : x)));
    setMsg({ tone: res.ok ? "success" : "error", text: res.message });
    return res.ok;
  };

  const confirmDelete = () => {
    const m = toDelete;
    if (!m) return;
    startDelete(async () => {
      const res = await deleteMedia(m.id);
      if (res.ok) setItems((list) => list.filter((x) => x.id !== m.id));
      setMsg({ tone: res.ok ? "success" : "error", text: res.message });
      setToDelete(null);
    });
  };

  const uploading = jobs.some((j) => j.state === "uploading" || j.state === "waiting");

  return (
    <div className="a-library">
      <div
        className={over ? "a-drop is-over" : "a-drop"}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
      >
        <CloudUpload aria-hidden="true" />
        <p>
          <strong>Drag files here</strong> or{" "}
          <button type="button" className="a-link" onClick={() => input.current?.click()}>
            browse your computer
          </button>
        </p>
        <p className="a-hint">
          Any images, PDFs, Word, Excel and PowerPoint files, videos, audio and zip files, several at once. Up to {MAX_LABEL} each (the storage limit). Web pages, SVG and program files
          aren&apos;t accepted, for the site&apos;s safety.
        </p>
        <input ref={input} type="file" multiple hidden onChange={(e) => upload([...(e.target.files ?? [])])} />
      </div>

      {jobs.length > 0 && (
        <ul className="a-jobs" aria-live="polite" aria-label="Uploads">
          {jobs.map((j) => (
            <li key={j.key} className={`a-job a-job--${j.state}`}>
              <span className="a-job__name">{j.name}</span>
              <span className="a-job__state">{j.state === "waiting" ? "Waiting…" : j.state === "uploading" ? "Uploading…" : j.state === "done" ? "Uploaded" : j.message}</span>
            </li>
          ))}
          {!uploading && (
            <li>
              <Button size="sm" variant="ghost" onClick={() => setJobs([])}>
                Clear this list
              </Button>
            </li>
          )}
        </ul>
      )}

      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}

      <div className="a-filters">
        <label className="a-search">
          <Search aria-hidden="true" />
          <span className="sr-only">Search files</span>
          <input
            type="search"
            value={q}
            placeholder="Search by file name or description"
            onChange={(e) => {
              setQ(e.target.value);
              setLimit(PAGE);
            }}
          />
        </label>
        <label>
          <span className="sr-only">File type</span>
          <select
            className="a-select"
            value={kind}
            onChange={(e) => {
              setKind(e.target.value as Kind | "");
              setLimit(PAGE);
            }}
          >
            <option value="">All types ({items.length})</option>
            {KINDS.filter((k) => counts[k.value]).map((k) => (
              <option key={k.value} value={k.value}>
                {k.label} ({counts[k.value]})
              </option>
            ))}
          </select>
        </label>
      </div>

      {items.length === 0 ? (
        <Empty title="The library is empty">
          <span>Upload your first file above: drag it onto the box, or use “browse your computer”.</span>
        </Empty>
      ) : shown.length === 0 ? (
        <Empty title="No files match" icon={<Search aria-hidden="true" />}>
          <span>Try another word or file type.</span>
        </Empty>
      ) : (
        <>
          <p className="a-hint">
            {shown.length === items.length ? `${items.length} files` : `${shown.length} of ${items.length} files`}, newest first.
          </p>
          <ul className="a-media-grid">
            {shown.slice(0, limit).map((m) => (
              <MediaCard key={m.id} item={m} used={usage[m.id]} onDelete={setToDelete} onAlt={saveAlt} />
            ))}
          </ul>
          {shown.length > limit && (
            <div className="a-more">
              <Button onClick={() => setLimit((l) => l + PAGE)}>Show more ({shown.length - limit} left)</Button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog open={Boolean(toDelete)} title="Delete this file?" confirmLabel="Delete file" busy={deleting} onCancel={() => setToDelete(null)} onConfirm={confirmDelete}>
        <p>“{toDelete?.name}” will be deleted for good. Any page or post that links to it will show a broken link.</p>
        {toDelete && usage[toDelete.id] && (
          <Notice tone="warn">
            It&apos;s used in {usage[toDelete.id].length === 1 ? "this post" : "these posts"}: {usage[toDelete.id].map((u) => u.title).join(", ")}. Replace it there first.
          </Notice>
        )}
      </ConfirmDialog>
    </div>
  );
}
