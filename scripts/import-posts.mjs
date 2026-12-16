// Imports the 43 migrated blog articles (lib/blog/posts.json) into the MySQL posts table.
// Run once after running mysql/schema.sql:
//   node --env-file=.env scripts/import-posts.mjs [--force]
import { readFile } from "node:fs/promises";
import { createConnection } from "mysql2/promise";
import crypto from "node:crypto";

const force = process.argv.includes("--force");
const host = process.env.DB_HOST || "localhost";
const port = Number(process.env.DB_PORT || 3306);
const user = process.env.DB_USER || "root";
const password = process.env.DB_PASSWORD || "";
const database = process.env.DB_NAME || "aset_college";
const dbUrl = process.env.DATABASE_URL;

const conn = await createConnection(dbUrl || { host, port, user, password, database });
const posts = JSON.parse(await readFile(new URL("../lib/blog/posts.json", import.meta.url), "utf8"));

const [existingRows] = await conn.execute("SELECT id, slug, updated_by, blocks FROM posts");
const existingMap = new Map((existingRows || []).map((r) => [r.slug, r]));

let added = 0;
let updated = 0;
let skipped = 0;

for (const p of posts) {
  const existing = existingMap.get(p.slug);
  if (existing && !force && existing.updated_by) {
    skipped++;
    continue;
  }

  const lead = p.blocks.find((b) => b.t === "img");
  const id = existing?.id || crypto.randomUUID();
  const publishedAt = `${p.date} 00:00:00.000`;
  const createdAt = p.published ? p.published.replace("T", " ").replace("Z", "") : publishedAt;
  const updatedAt = p.modified ? p.modified.replace("T", " ").replace("Z", "") : createdAt;

  const row = [
    id,
    p.slug,
    p.title,
    p.excerpt || null,
    p.category || null,
    JSON.stringify(p.tags || []),
    JSON.stringify(p.blocks || []),
    p.hero ? `/assets/img/${p.hero}.webp` : null,
    lead?.alt ?? null,
    "ASET College",
    "published",
    publishedAt,
    p.minutes || 3,
    p.source || null,
    createdAt,
    updatedAt,
  ];

  await conn.execute(
    `INSERT INTO posts (id, slug, title, excerpt, category, tags, blocks, cover_url, cover_alt, author_name, status, published_at, reading_minutes, source_url, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       title = VALUES(title),
       excerpt = VALUES(excerpt),
       category = VALUES(category),
       tags = VALUES(tags),
       blocks = VALUES(blocks),
       cover_url = VALUES(cover_url),
       cover_alt = VALUES(cover_alt),
       updated_at = VALUES(updated_at)`,
    row,
  );

  if (existing) updated++;
  else added++;
}

console.log(`posts.json: ${posts.length} articles. Added: ${added}, Updated: ${updated}, Kept admin edits: ${skipped}`);
await conn.end();
