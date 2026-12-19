import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Plus, Search } from "lucide-react";
import { and, desc, eq, like, sql } from "drizzle-orm";
import { Badge, Card, Empty, LinkButton, Notice, PageHeader, fmtDate, fmtDateTime } from "@/components/admin/ui";
import { requireStaff } from "@/lib/admin/auth";
import { publicOrigin } from "@/lib/admin/content/origin";
import { CATEGORIES } from "@/lib/blog";
import { db, posts, type PostStatus } from "@/lib/db";
import "../../content.css";

export const metadata: Metadata = { title: "Blog" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
/** Published with a date still to come: it goes live on that day. */
const isScheduled = (p: { status: string; published_at: string | null }) => p.status === "published" && Boolean(p.published_at) && Date.parse(p.published_at!) > Date.now();

const STATUSES = [
  { value: "", label: "All posts" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
];

/** All blog posts with search and filters; each opens in the editor. */
export default async function BlogAdminPage({ searchParams }: PageProps<"/admin/blog">) {
  await requireStaff("blog");
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 80);
  const status = one(sp.status);
  const category = one(sp.category);
  const deleted = one(sp.deleted);

  const conditions = [];
  if (q) {
    conditions.push(like(posts.title, `%${q.replace(/[%_\\]/g, " ")}%`));
  }
  if (status === "published" || status === "draft") {
    conditions.push(eq(posts.status, status as PostStatus));
  }
  if ((CATEGORIES as readonly string[]).includes(category)) {
    conditions.push(eq(posts.category, category));
  }

  const whereClause = conditions.length ? and(...conditions) : undefined;

  let postList: Array<{
    id: string;
    slug: string;
    title: string;
    category: string | null;
    status: PostStatus;
    published_at: string | null;
    updated_at: string;
  }> = [];
  let count: number | null = null;
  let errorMsg: string | null = null;
  let total = 0;
  let drafts = 0;

  try {
    const [fetchedPosts, countRow, totalRow, draftRow] = await Promise.all([
      db
        .select({
          id: posts.id,
          slug: posts.slug,
          title: posts.title,
          category: posts.category,
          status: posts.status,
          published_at: posts.publishedAt,
          updated_at: posts.updatedAt,
        })
        .from(posts)
        .where(whereClause)
        .orderBy(desc(posts.updatedAt))
        .limit(300),
      db
        .select({ count: sql<number>`count(*)` })
        .from(posts)
        .where(whereClause),
      db
        .select({ count: sql<number>`count(*)` })
        .from(posts),
      db
        .select({ count: sql<number>`count(*)` })
        .from(posts)
        .where(eq(posts.status, "draft")),
    ]);

    postList = fetchedPosts;
    count = Number(countRow[0]?.count ?? 0);
    total = Number(totalRow[0]?.count ?? 0);
    drafts = Number(draftRow[0]?.count ?? 0);
  } catch (err) {
    errorMsg = err instanceof Error ? err.message : "Database query failed";
  }

  const origin = await publicOrigin();
  const filtered = Boolean(q || status || category);

  return (
    <>
      <PageHeader
        title="Blog"
        description={`Write, edit and publish articles for the website's blog. ${total} posts${drafts ? `, ${drafts} of them drafts` : ""}.`}
        actions={
          <LinkButton href="/blog/new" variant="primary" icon={<Plus aria-hidden="true" />}>
            New post
          </LinkButton>
        }
      />
      {deleted && <Notice tone="success">Deleted “{deleted}”.</Notice>}
      {errorMsg && <Notice tone="error">Couldn&apos;t load the posts: {errorMsg}</Notice>}

      <form className="a-filters" role="search" aria-label="Find posts">
        <label className="a-search">
          <Search aria-hidden="true" />
          <span className="sr-only">Search titles</span>
          <input type="search" name="q" defaultValue={q} placeholder="Search titles" />
        </label>
        <label>
          <span className="sr-only">Status</span>
          <select className="a-select" name="status" defaultValue={status}>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Category</span>
          <select className="a-select" name="category" defaultValue={category}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <button className="a-btn a-btn--secondary" type="submit">
          Apply
        </button>
        {filtered && (
          <Link className="a-btn a-btn--ghost" href="/blog">
            Clear
          </Link>
        )}
      </form>

      <Card flush>
        {!postList.length ? (
          filtered ? (
            <Empty title="No posts match these filters" icon={<Search aria-hidden="true" />}>
              <span>Try other words, or clear the filters.</span>
            </Empty>
          ) : (
            <Empty title="No blog posts yet" icon={<FileText aria-hidden="true" />}>
              <span>Click “New post” to write the first one.</span>
            </Empty>
          )
        ) : (
          <div className="a-table-wrap">
            <table className="a-table a-table--posts">
              <caption className="sr-only">Blog posts, most recently changed first</caption>
              <thead>
                <tr>
                  <th scope="col">Title</th>
                  <th scope="col">Category</th>
                  <th scope="col">Status</th>
                  <th scope="col">Published</th>
                  <th scope="col">Last changed</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {postList.map((p) => {
                  const scheduled = isScheduled(p);
                  return (
                    <tr key={p.id}>
                      <td data-label="Title">
                        <Link className="a-row-link" href={`/blog/${p.id}`}>
                          {p.title}
                        </Link>
                      </td>
                      <td data-label="Category" className="a-muted">
                        {p.category ?? "–"}
                      </td>
                      <td data-label="Status">{scheduled ? <Badge tone="violet">Scheduled</Badge> : p.status === "published" ? <Badge tone="green">Published</Badge> : <Badge tone="amber">Draft</Badge>}</td>
                      <td data-label="Published" className="a-nowrap">
                        {p.published_at ? fmtDate(p.published_at) : "–"}
                      </td>
                      <td data-label="Last changed" className="a-nowrap a-muted">
                        {fmtDateTime(p.updated_at)}
                      </td>
                      <td className="a-nowrap a-table__actions">
                        <Link className="a-btn a-btn--sm a-btn--secondary" href={`/blog/${p.id}`}>
                          Edit
                        </Link>
                        {p.status === "published" && !scheduled && (
                          <a className="a-btn a-btn--sm a-btn--ghost" href={`${origin}/blog/${p.slug}`} target="_blank" rel="noopener">
                            View<span className="sr-only"> “{p.title}” on the site</span>
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {postList && count != null && count > postList.length && <p className="a-hint a-list-note">Showing the {postList.length} most recently changed of {count}. Search to find older posts.</p>}
    </>
  );
}
