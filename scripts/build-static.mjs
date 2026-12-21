#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

console.log('🚀 Starting static site generation (SSG) for cPanel deployment...');

// 1. Generate search index JSON
console.log('📦 Generating public/api/search-index.json...');
const postsJsonPath = path.join(rootDir, 'lib/blog/posts.json');
if (fs.existsSync(postsJsonPath)) {
  const posts = JSON.parse(fs.readFileSync(postsJsonPath, 'utf8'));
  const cards = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    date: p.date,
    category: p.category,
    excerpt: p.excerpt,
    minutes: p.minutes,
    hero: p.hero,
    cover: null,
    coverAlt: p.lead?.alt || '',
    modified: p.modified || null,
    headings: [],
  }));
  const normalize = (s) => (s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const searchIndex = cards.map((c) => ({
    slug: c.slug,
    title: c.title,
    category: c.category,
    hero: c.hero,
    date: c.date,
    query: normalize(`${c.title} ${c.category} ${c.excerpt}`),
  }));
  fs.mkdirSync(path.join(rootDir, 'public/api'), { recursive: true });
  fs.writeFileSync(
    path.join(rootDir, 'public/api/search-index.json'),
    JSON.stringify(searchIndex),
    'utf8'
  );
  console.log(`✓ Search index generated (${searchIndex.length} articles).`);
}

// 2. Temporarily move server-only routes out of Next's app tree. Keep this
// staging directory separate from server-runtime/, which may contain a user's
// saved runtime files from an earlier export attempt.
console.log('📁 Isolating server-only files temporarily for static export...');
const stagingDir = fs.mkdtempSync(path.join(rootDir, '.static-export-'));

const moves = [
  { src: 'proxy.ts', dest: 'server-runtime/proxy.ts' },
  { src: 'app/(admin)', dest: 'server-runtime/admin' },
  { src: 'app/api', dest: 'server-runtime/api' },
  { src: 'app/(site)/blog/preview', dest: 'server-runtime/blog-preview' },
];

const movedList = [];
try {
  for (const { src, dest } of moves) {
    const srcPath = path.join(rootDir, src);
    const destPath = path.join(stagingDir, dest);
    if (fs.existsSync(srcPath)) {
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.renameSync(srcPath, destPath);
      movedList.push({ srcPath, destPath });
      console.log(`  Moved ${src} -> ${dest}`);
    }
  }

  // 3. Build Next.js static export using webpack (bypasses Turbopack Google Font query parser bug)
  console.log('⚡ Running Next.js static export build...');
  // Clean .next cache to avoid stale font artifacts
  fs.rmSync(path.join(rootDir, '.next'), { recursive: true, force: true });

  execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['next', 'build', '--webpack'], {
    cwd: rootDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'production',
      STATIC_EXPORT: 'true',
    },
  });

  // 4. Ensure .htaccess and API scripts are in out/
  console.log('📄 Synchronizing .htaccess and PHP endpoints to out/...');
  const outDir = path.join(rootDir, 'out');
  const htaccessSrc = path.join(rootDir, 'public/.htaccess');
  const htaccessDest = path.join(outDir, '.htaccess');
  if (fs.existsSync(htaccessSrc)) {
    fs.copyFileSync(htaccessSrc, htaccessDest);
  }

  // Copy all public/api contents (contact.php, db-config, forms/ directory, search-index)
  const apiSrcDir = path.join(rootDir, 'public/api');
  const apiDestDir = path.join(outDir, 'api');
  if (fs.existsSync(apiSrcDir)) {
    fs.cpSync(apiSrcDir, apiDestDir, { recursive: true });
  }

  // 5. Package out/ into cpanel-upload.zip
  console.log('🗜️  Creating cpanel-upload.zip archive...');
  const zipFile = path.join(rootDir, 'cpanel-upload.zip');
  if (fs.existsSync(zipFile)) {
    fs.unlinkSync(zipFile);
  }

  execFileSync('zip', ['-r', '-q', zipFile, '.'], { cwd: outDir, stdio: 'inherit' });

  const stats = fs.statSync(zipFile);
  const mb = (stats.size / (1024 * 1024)).toFixed(1);
  console.log(`✅ Deployment package ready: cpanel-upload.zip (${mb} MB)`);
  console.log('👉 Upload cpanel-upload.zip to your cPanel public_html/ and Extract!');
} finally {
  // 6. ALWAYS restore server files back to app/ for local development & fullstack runtime
  console.log('🔄 Restoring server files back to app/ for local runtime...');
  for (const { srcPath, destPath } of movedList) {
    if (fs.existsSync(destPath)) {
      fs.mkdirSync(path.dirname(srcPath), { recursive: true });
      fs.renameSync(destPath, srcPath);
    }
  }
  fs.rmSync(stagingDir, { recursive: true, force: true });
  console.log('✓ All server files restored to original locations.');
}
