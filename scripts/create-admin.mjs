// Creates (or promotes) an admin account in MySQL:
//   node --env-file=.env scripts/create-admin.mjs you@example.com "Full Name" [password]
// Without a password, an invite token and link are created.
import { createConnection } from "mysql2/promise";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const [email, name = "", password] = process.argv.slice(2);
const host = process.env.DB_HOST || "localhost";
const port = Number(process.env.DB_PORT || 3306);
const user = process.env.DB_USER || "root";
const passwordDb = process.env.DB_PASSWORD || "";
const database = process.env.DB_NAME || "aset_college";
const dbUrl = process.env.DATABASE_URL;

if (!email) {
  console.error('Usage: node --env-file=.env scripts/create-admin.mjs email "Full Name" [password]');
  process.exit(1);
}

const conn = await createConnection(dbUrl || { host, port, user, password: passwordDb, database });

const cleanEmail = email.trim().toLowerCase();
const cleanName = name.trim();
const now = new Date().toISOString();

const [existingUsers] = await conn.execute("SELECT id FROM users WHERE email = ? LIMIT 1", [cleanEmail]);
let id;

if (existingUsers && existingUsers.length > 0) {
  id = existingUsers[0].id;
  if (password) {
    const hash = await bcrypt.hash(password, 10);
    await conn.execute(
      "UPDATE users SET password_hash = ?, email_confirmed_at = ?, raw_app_meta_data = ? WHERE id = ?",
      [hash, now, JSON.stringify({ role: "admin" }), id],
    );
  }
} else {
  id = crypto.randomUUID();
  const hash = password ? await bcrypt.hash(password, 10) : null;
  await conn.execute(
    "INSERT INTO users (id, email, password_hash, email_confirmed_at, raw_user_meta_data, raw_app_meta_data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [
      id,
      cleanEmail,
      hash,
      password ? now : null,
      JSON.stringify({ full_name: cleanName }),
      JSON.stringify({ role: "admin" }),
      now,
      now,
    ],
  );
}

// Upsert profile
await conn.execute(
  `INSERT INTO profiles (id, email, full_name, role, active, created_at)
   VALUES (?, ?, ?, 'admin', 1, ?)
   ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), role = 'admin', active = 1`,
  [id, cleanEmail, cleanName || null, now],
);

if (!password) {
  const token = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
  const expires = new Date(Date.now() + 24 * 3600 * 1000).toISOString();
  await conn.execute(
    "INSERT INTO auth_tokens (user_id, token_hash, type, expires_at, created_at) VALUES (?, ?, 'invite', ?, ?)",
    [id, token, expires, now],
  );
  const adminUrl = (process.env.ADMIN_URL ?? "http://admin.localhost:3000").replace(/\/$/, "");
  console.log(`Admin ready: ${cleanEmail}`);
  console.log(`Invite link (valid 24h): ${adminUrl}/auth/confirm?token_hash=${token}&type=invite&next=/set-password`);
} else {
  console.log(`Admin ready with password: ${cleanEmail}`);
}

await conn.end();
