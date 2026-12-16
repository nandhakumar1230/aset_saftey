"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Eye, ImagePlus, Trash2 } from "lucide-react";
import { Badge, Button, Card, Field, Input, Notice, Select, Textarea } from "@/components/admin/ui";
import { deletePost, savePost, type Intent, type PostInput } from "@/lib/admin/content/posts";
import { ConfirmDialog } from "./ConfirmDialog";
import { MediaPicker } from "./MediaPicker";
import { RichEditor } from "./RichEditor";

export type EditorPost = PostInput & {
  status: "draft" | "published";
  publishedAt: string | null;
  updatedAt: string | null;
  /** Migrated from the old site and not yet saved in the editor. */
  migrated: boolean;
  previewUrl: string | null;
};

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");

const FIELDS: (keyof PostInput)[] = ["title", "slug", "category", "excerpt", "dek", "coverUrl", "coverAlt", "bodyHtml", "seoTitle", "seoDescription", "author", "publishDate"];
const snapshot = (p: PostInput) => JSON.stringify(FIELDS.map((f) => p[f] ?? ""));
// The confirmation survives the page refreshing itself after a save (a new post moves to its own address).
const FLASH = "a-post-flash";
const readFlash = (id: string | null): { tone: "success" | "error"; text: string } | null => {
  try {
    const v = JSON.parse(sessionStorage.getItem(FLASH) ?? "null");
    sessionStorage.removeItem(FLASH);
    return v && v.id === id && Date.now() - v.at < 15000 ? { tone: v.tone, text: v.text } : null;
  } catch {
    return null;
  }
};

const inFuture = (iso: string | null) => Boolean(iso) && Date.parse(iso!) > Date.now();
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }) : "");

function Counter({ value, ideal }: { value: string; ideal: number }) {
  const n = value.length;
  return (
    <span className={n > ideal ? "a-count a-count--over" : "a-count"}>
      {n} / {ideal} characters{n > ideal ? " (may be cut short in Google)" : ""}
    </span>
  );
}

/** Write or edit a blog post: text, cover, details, search-engine fields, then save, publish or unpublish. */
export function PostEditor({ initial, categories, siteOrigin }: { initial: EditorPost; categories: readonly string[]; siteOrigin: string }) {
  const router = useRouter();
  const [post, setPost] = useState<EditorPost>(initial);
  const [saved, setSaved] = useState(() => snapshot(initial));
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [errors, setErrors] = useState<Partial<Record<keyof PostInput, string>>>({});
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  useEffect(() => {
    const f = readFlash(initial.id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from sessionStorage after mounting
    if (f) setMsg(f);
  }, [initial.id]);
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<Intent | "delete" | null>(null);
  const [coverPicker, setCoverPicker] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const dirty = snapshot(post) !== saved;
  const published = post.status === "published";
  const scheduled = published && inFuture(post.publishedAt);
  const publicUrl = `${siteOrigin}/blog/${post.slug}`;

  const set = <K extends keyof EditorPost>(k: K, v: EditorPost[K]) => setPost((p) => ({ ...p, [k]: v }));
  const setTitle = (v: string) => setPost((p) => ({ ...p, title: v, ...(slugTouched ? {} : { slug: slugify(v) }) }));

  // Leaving with unsaved changes asks first.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function run(intent: Intent) {
    setBusy(intent);
    setMsg(null);
    start(async () => {
      const input: PostInput = Object.fromEntries(FIELDS.map((f) => [f, post[f] ?? ""])) as PostInput;
      input.id = post.id;
      const res = await savePost(input, intent);
      setBusy(null);
      if (!res.ok) {
        setErrors(res.errors);
        setMsg({ tone: "error", text: res.message });
        return;
      }
      setErrors({});
      const next: EditorPost = {
        ...post,
        id: res.id,
        slug: res.slug,
        status: res.status,
        publishedAt: res.publishedAt,
        updatedAt: res.updatedAt,
        previewUrl: res.previewUrl,
        migrated: false,
        publishDate: res.publishedAt ? new Date(res.publishedAt).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) : "",
      };
      setPost(next);
      setSaved(snapshot(next));
      setSlugTouched(true);
      setMsg({ tone: "success", text: res.message });
      try {
        sessionStorage.setItem(FLASH, JSON.stringify({ id: res.id, at: Date.now(), tone: "success", text: res.message }));
      } catch {}
      // A new post now has its own address in the admin.
      if (!post.id) window.history.replaceState(null, "", `/blog/${res.id}`);
    });
  }

  // Ctrl/Cmd + S saves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!pending) run("save");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function remove() {
    if (!post.id) return;
    setBusy("delete");
    start(async () => {
      const res = await deletePost(post.id!);
      setBusy(null);
      if (!res.ok) {
        setConfirmDelete(false);
        setMsg({ tone: "error", text: res.message });
        return;
      }
      setSaved(snapshot(post)); // nothing left to lose
      router.push(`/blog?deleted=${encodeURIComponent(post.title)}`);
    });
  }

  const err = (k: keyof PostInput) => errors[k];
  const statusBadge = useMemo(() => (scheduled ? <Badge tone="violet">Scheduled</Badge> : published ? <Badge tone="green">Published</Badge> : <Badge tone="amber">Draft</Badge>), [scheduled, published]);

  return (
    <div className="a-post">
      <div className="a-post__status">
        {statusBadge}
        <span className="a-muted">
          {dirty ? "Unsaved changes" : post.updatedAt ? `Saved ${when(post.updatedAt)}` : "Not saved yet"}
          {published && post.publishedAt && ` · ${scheduled ? "Goes live" : "Published"} ${when(post.publishedAt)}`}
        </span>
      </div>

      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      {post.migrated && (
        <Notice>
          This article came from the old website. You can edit it like any other post; when you save, it&apos;s stored in the editor&apos;s format. Its look on the site stays the same.
        </Notice>
      )}

      <div className="a-post__grid">
        <div className="a-post__main">
          <Card>
            <div className="a-form">
              <Field label="Title" htmlFor="p-title" error={err("title")}>
                <Input id="p-title" className="a-input--title" value={post.title} maxLength={200} onChange={(e) => setTitle(e.target.value)} aria-invalid={Boolean(err("title"))} placeholder="What is this article about?" />
              </Field>
              <Field
                label="Web address"
                htmlFor="p-slug"
                error={err("slug")}
                hint={published ? "Changing the address of a published post breaks links people have already shared." : "Filled in from the title. Lowercase words joined by hyphens."}
              >
                <div className="a-prefix">
                  <span aria-hidden="true">/blog/</span>
                  <Input
                    id="p-slug"
                    value={post.slug}
                    maxLength={120}
                    aria-invalid={Boolean(err("slug"))}
                    onChange={(e) => {
                      setSlugTouched(true);
                      set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-"));
                    }}
                    onBlur={() => set("slug", slugify(post.slug))}
                  />
                </div>
              </Field>
              <Field label="Subtitle (optional)" htmlFor="p-dek" hint="One line shown under the title on the article page.">
                <Input id="p-dek" value={post.dek} maxLength={300} onChange={(e) => set("dek", e.target.value)} />
              </Field>
              <div className="a-field">
                <label className="a-label" htmlFor="p-body">
                  Article
                </label>
                <RichEditor id="p-body" initialHtml={initial.bodyHtml} onChange={(html) => set("bodyHtml", html)} invalid={Boolean(err("bodyHtml"))} describedBy="p-body-hint" />
                {err("bodyHtml") ? (
                  <span className="a-error">{err("bodyHtml")}</span>
                ) : (
                  <span className="a-hint" id="p-body-hint">
                    Use “Heading” for each section: headings make the article&apos;s table of contents.
                  </span>
                )}
              </div>
            </div>
          </Card>
        </div>

        <aside className="a-post__side">
          <Card title="Publish">
            <div className="a-form">
              <Field label="Publish date" htmlFor="p-date" error={err("publishDate")} hint="Leave empty to use the day you publish. A future date schedules the post: it appears on the site that day.">
                <Input id="p-date" type="date" value={post.publishDate} onChange={(e) => set("publishDate", e.target.value)} />
              </Field>
              <div className="a-post__actions">
                {published ? (
                  <>
                    <Button variant="primary" block onClick={() => run("save")} disabled={pending}>
                      {busy === "save" ? "Saving…" : "Save changes"}
                    </Button>
                    <Button block onClick={() => run("unpublish")} disabled={pending}>
                      {busy === "unpublish" ? "Unpublishing…" : "Unpublish (back to draft)"}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="primary" block onClick={() => run("publish")} disabled={pending}>
                      {busy === "publish" ? "Publishing…" : "Publish"}
                    </Button>
                    <Button block onClick={() => run("save")} disabled={pending}>
                      {busy === "save" ? "Saving…" : "Save draft"}
                    </Button>
                  </>
                )}
                {post.previewUrl ? (
                  <a className="a-btn a-btn--ghost a-btn--block" href={`${siteOrigin}${post.previewUrl}`} target="_blank" rel="noopener">
                    <Eye aria-hidden="true" />
                    Preview{dirty ? " (last saved version)" : ""}
                  </a>
                ) : (
                  <span className="a-hint">Save once to get a preview link.</span>
                )}
                {published && !scheduled && !dirty && (
                  <a className="a-btn a-btn--ghost a-btn--block" href={publicUrl} target="_blank" rel="noopener">
                    <ExternalLink aria-hidden="true" />
                    View on the site
                  </a>
                )}
              </div>
            </div>
          </Card>

          <Card title="Cover image" description="Shown at the top of the article and on blog cards.">
            <div className="a-form">
              {post.coverUrl ? (
                <img className="a-cover" src={post.coverUrl.startsWith("/") ? `${siteOrigin}${post.coverUrl}` : post.coverUrl} alt="" />
              ) : (
                <div className="a-cover a-cover--empty">No cover image</div>
              )}
              {err("coverUrl") && <span className="a-error">{err("coverUrl")}</span>}
              <div className="a-row">
                <Button icon={<ImagePlus aria-hidden="true" />} onClick={() => setCoverPicker(true)}>
                  {post.coverUrl ? "Change image" : "Choose or upload"}
                </Button>
                {post.coverUrl && (
                  <Button variant="ghost" onClick={() => setPost((p) => ({ ...p, coverUrl: "", coverAlt: "" }))}>
                    Remove
                  </Button>
                )}
              </div>
              {post.coverUrl && (
                <Field label="Image description (alt text)" htmlFor="p-alt" error={err("coverAlt")}>
                  <Input id="p-alt" value={post.coverAlt} maxLength={300} onChange={(e) => set("coverAlt", e.target.value)} aria-invalid={Boolean(err("coverAlt"))} />
                </Field>
              )}
            </div>
          </Card>

          <Card title="Details">
            <div className="a-form">
              <Field label="Category" htmlFor="p-cat" error={err("category")}>
                <Select id="p-cat" value={post.category} onChange={(e) => set("category", e.target.value)} aria-invalid={Boolean(err("category"))}>
                  <option value="">Choose a category…</option>
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Summary" htmlFor="p-excerpt" error={err("excerpt")} hint="Two or three sentences for the blog cards and site search. Left empty, the first paragraph is used.">
                <Textarea id="p-excerpt" value={post.excerpt} maxLength={400} rows={4} onChange={(e) => set("excerpt", e.target.value)} aria-invalid={Boolean(err("excerpt"))} />
              </Field>
              <Field label="Author" htmlFor="p-author" hint="Shown under the title.">
                <Input id="p-author" value={post.author} maxLength={80} onChange={(e) => set("author", e.target.value)} />
              </Field>
            </div>
          </Card>

          <Card title="Search engines" description="Optional. How the post appears in Google results; the title and summary are used when empty.">
            <div className="a-form">
              <Field label="Search title" htmlFor="p-seo-title">
                <Input id="p-seo-title" value={post.seoTitle} maxLength={120} onChange={(e) => set("seoTitle", e.target.value)} placeholder={post.title ? `${post.title} | ASET College Blog` : ""} />
                <Counter value={post.seoTitle} ideal={60} />
              </Field>
              <Field label="Search description" htmlFor="p-seo-desc">
                <Textarea id="p-seo-desc" value={post.seoDescription} maxLength={320} rows={3} onChange={(e) => set("seoDescription", e.target.value)} placeholder={post.excerpt} />
                <Counter value={post.seoDescription} ideal={155} />
              </Field>
            </div>
          </Card>

          {post.id && (
            <Card title="Delete post">
              <p className="a-muted a-post__danger-text">Removes the post for good{published ? ", and takes it off the site" : ""}. This can&apos;t be undone.</p>
              <Button variant="danger" icon={<Trash2 aria-hidden="true" />} onClick={() => setConfirmDelete(true)}>
                Delete post
              </Button>
            </Card>
          )}
        </aside>
      </div>

      <MediaPicker
        open={coverPicker}
        title="Choose a cover image"
        onClose={() => setCoverPicker(false)}
        onPick={(img) => {
          setPost((p) => ({ ...p, coverUrl: img.url, coverAlt: img.alt }));
          setCoverPicker(false);
        }}
      />
      <ConfirmDialog open={confirmDelete} title="Delete this post?" confirmLabel="Delete post" busy={busy === "delete"} onCancel={() => setConfirmDelete(false)} onConfirm={remove}>
        <p>
          “{post.title || "Untitled"}” will be deleted for good{published ? " and removed from the website. Anyone opening its link will see “page not found”" : ""}.
        </p>
      </ConfirmDialog>
    </div>
  );
}
