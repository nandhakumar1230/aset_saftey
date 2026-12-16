import type { Metadata } from "next";
import { desc, isNotNull, or } from "drizzle-orm";
import { Notice, PageHeader } from "@/components/admin/ui";
import { MediaLibrary } from "@/components/admin/content/MediaLibrary";
import { requireStaff } from "@/lib/admin/auth";
import type { MediaItem } from "@/lib/admin/content/files";
import { db, media, posts } from "@/lib/db";
import "../../content.css";

export const metadata: Metadata = { title: "Media library" };

/** Every uploaded file (images, PDFs, documents, videos…), with upload, links, descriptions and delete. */
export default async function MediaPage() {
  await requireStaff("media");

  let items: MediaItem[] = [];
  let errorMsg: string | null = null;
  const usage: Record<string, { id: string; title: string }[]> = {};

  try {
    const [mediaRows, postRows] = await Promise.all([
      db
        .select({
          id: media.id,
          url: media.url,
          path: media.path,
          name: media.name,
          mime: media.mime,
          size: media.size,
          width: media.width,
          height: media.height,
          alt: media.alt,
          created_at: media.createdAt,
        })
        .from(media)
        .orderBy(desc(media.createdAt))
        .limit(1000),
      db
        .select({
          id: posts.id,
          title: posts.title,
          cover_url: posts.coverUrl,
          body_html: posts.bodyHtml,
        })
        .from(posts)
        .where(or(isNotNull(posts.coverUrl), isNotNull(posts.bodyHtml))),
    ]);

    items = mediaRows;
    for (const m of items) {
      const used = (postRows ?? [])
        .filter((p) => p.cover_url === m.url || (p.body_html ?? "").includes(m.url))
        .map((p) => ({ id: p.id, title: p.title }));
      if (used.length) usage[m.id] = used;
    }
  } catch (err) {
    errorMsg = err instanceof Error ? err.message : "Failed to load media";
  }

  return (
    <>
      <PageHeader
        title="Media library"
        description="Upload images, PDFs (brochures, circulars), documents, spreadsheets and videos, then copy a file's link to use it anywhere on the site or in posts."
      />
      {errorMsg && <Notice tone="error">Couldn&apos;t load the library: {errorMsg}</Notice>}
      <MediaLibrary initial={items} usage={usage} />
    </>
  );
}
