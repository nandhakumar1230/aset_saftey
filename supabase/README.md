# ASET admin: going live with Supabase

The admin (admin.asetcollege.ac.in) and the site's data features (enquiries, analytics, blog editing, uploads) run on
Supabase. Until the environment variables are set, the public site works exactly as before and the admin shows
"being set up".

## 1. Create the Supabase project
- **Create it:** supabase.com → New project. Name it `aset-college`, set the region to **South Asia (Mumbai)**, and keep the
  database password safe.
- **Copy into `web/.env` and Vercel** (see `.env.example`):
  - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SECRET_KEY`, from Project Settings → API Keys;
  - `SUPABASE_DB_URL`, the Session pooler connection string, with the password.

## 2. Database
Run every migration in order against `SUPABASE_DB_URL`:
```
for f in supabase/migrations/*.sql; do psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f "$f"; done
```
(or `npx supabase db push --db-url "$SUPABASE_DB_URL"`).

## 3. Auth settings (Supabase dashboard → Authentication)
- **Sign In / Providers:**
  - Email on, Confirm email on;
  - **Allow new users to sign up: OFF** (staff are invited from the admin's Team page).
- **URL Configuration:**
  - Site URL `https://admin.asetcollege.ac.in`;
  - Redirect URLs `https://admin.asetcollege.ac.in/**`.
- **Emails → Templates:**
  - paste `templates/invite.html` into **Invite user**, with the subject "You're invited to the ASET College admin";
  - paste `templates/recovery.html` into **Reset password**, with the subject "Reset your ASET admin password".
- **Emails → SMTP Settings:** set up custom SMTP (for example Resend: host `smtp.resend.com`, port 465, user `resend`,
  password = the Resend API key). The sender must be on a domain verified in Resend, such as `no-reply@asetcollege.ac.in`.
  Supabase's built-in mailer only sends a few emails an hour, and only to the project's own team, so invites and password
  resets need this.

## 4. Vercel
Add every variable from `.env.example` in Vercel → Project → Settings → Environment Variables (Production), then
redeploy.

## 5. First admin and content
```
node --env-file=.env scripts/create-admin.mjs you@asetcollege.ac.in "Your Name"      # sends an invite
node --env-file=.env scripts/import-posts.mjs                                           # the 43 existing blog posts
```
Then sign in at https://admin.asetcollege.ac.in and invite the rest of the team from **Team**.

## Local development
`npx supabase start` (Docker) runs everything locally. `config.toml` already has the right settings: sign-up off,
the email templates, and admin.localhost redirects. Emails land in Mailpit at http://127.0.0.1:54324.
