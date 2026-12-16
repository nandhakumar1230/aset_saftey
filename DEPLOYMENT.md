# Production Server Deployment Guide: asetsafety.ac.in

## 🚀 Quickest Way: Deploying to cPanel (No SSH, No Node.js Required)

If your cPanel shared hosting has **no SSH terminal** and **no Node.js App setup**, you can deploy the complete static build in 2 minutes:

### 1. Build the Static Package (Locally)
Run:
```bash
npm run export
```
This generates the full static build in `out/` and bundles it into `cpanel-upload.zip` (~152 MB) with `.htaccess` and PHP form handlers pre-configured.

### 2. Upload via cPanel File Manager
1. Log into your **cPanel** dashboard.
2. Open **File Manager** and navigate into `public_html/`.
3. If there are previous files in `public_html/`, back them up or delete them.
4. Click **Upload** in the top toolbar and select **`cpanel-upload.zip`** (located in your project's `web/` directory).
5. Once upload completes (100%), go back to File Manager.
6. Right-click **`cpanel-upload.zip`** and choose **Extract** (extract to `/public_html`).
7. **Ensure hidden files are visible**: In File Manager, click **Settings** (top right) -> Check **"Show Hidden Files (dotfiles)"** -> Click **Save**. Verify that `.htaccess` is present in `public_html/`.
8. Delete `cpanel-upload.zip` from `public_html` to free up disk space.

### 3. Verification & Form Submissions
- Visit `https://asetsafety.ac.in` in your browser. All pages (about, admission, programmes, placement, blogs) will load instantly.
- Form submissions (enquiry, contact, applications) are handled automatically by `api/contact.php` using standard cPanel PHP `mail()`.
- (Optional) In cPanel -> **Select PHP Version** or `.htaccess`, you can set the email recipient:
  `SetEnv LEAD_ALERT_TO admissions@asetsafety.ac.in` (defaults to `admissions@asetsafety.ac.in`).

---

This guide covers deploying the **ASET College** Next.js application with MySQL on Linux servers (Ubuntu/Debian/CentOS) running **Apache / LiteSpeed** or **cPanel**.

---

## 1. Architecture Overview

- **Public Site**: `https://asetsafety.ac.in` (and `https://www.asetsafety.ac.in`)
- **Admin Panel**: `https://admin.asetsafety.ac.in` (rewritten via `proxy.ts`)
- **Web Server**: Apache 2.4+ / LiteSpeed (Reverse Proxy with `.htaccess`)
- **App Server**: Node.js 20+ LTS managed by **PM2** (or Phusion Passenger on cPanel)
- **Database**: MySQL 8.0+ / MariaDB 10.5+

---

## 2. DNS Configuration

Before setting up SSL, ensure your DNS records point to your server IP:

| Type | Name | Target / Value | TTL |
| :--- | :--- | :--- | :--- |
| **A** | `@` (or `asetsafety.ac.in`) | `YOUR_SERVER_PUBLIC_IP` | 3600 |
| **A** or **CNAME** | `www` | `asetsafety.ac.in` | 3600 |
| **A** or **CNAME** | `admin` | `YOUR_SERVER_PUBLIC_IP` | 3600 |

> **Important:** The admin CMS/CRM is accessible exclusively via `admin.asetsafety.ac.in`. Ensure the `admin` subdomain resolves to the same server IP.

---

## 3. Server Prerequisites (VPS / Ubuntu / Debian)

### Step 3.1: Install Node.js 20 LTS & PM2
```bash
# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 process manager globally
sudo npm install -g pm2
```

### Step 3.2: Enable Required Apache Modules
Ensure Apache has the proxy, rewrite, and header modules enabled:
```bash
sudo a2enmod rewrite proxy proxy_http headers expires ssl
sudo systemctl restart apache2
```

### Step 3.3: MySQL Database Setup
Log into MySQL and create the database:
```bash
mysql -u root -p
```
Run the following SQL commands:
```sql
CREATE DATABASE IF NOT EXISTS `aset_safety` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create application user (replace 'your_strong_password')
CREATE USER IF NOT EXISTS 'aset_user'@'localhost' IDENTIFIED BY 'your_strong_password';
GRANT ALL PRIVILEGES ON `aset_safety`.* TO 'aset_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

Import the initial MySQL schema:
```bash
cd /path/to/web
mysql -u aset_user -p aset_safety < mysql/schema.sql
```

---

## 4. Application Installation & Configuration

### Step 4.1: Deploy Code to Server
Place the project in `/var/www/asetsafety` (or your cPanel `public_html`):
```bash
cd /var/www/asetsafety
```

### Step 4.2: Configure `.env`
Create your production `.env` file from `.env.example`:
```bash
cp .env.example .env
nano .env
```
Fill in your production parameters:
```env
# ---- MySQL Database ----------------------------------------------------------------------------------
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=aset_user
DB_PASSWORD=your_strong_password
DB_NAME=aset_safety

# ---- Authentication & Security -----------------------------------------------------------------------
# Generate a random 32+ character secret: (run `openssl rand -hex 32` in terminal)
JWT_SECRET=paste_your_generated_random_secret_here

# ---- Domains & Admin ---------------------------------------------------------------------------------
NEXT_PUBLIC_SITE_URL=asetsafety.ac.in
ADMIN_URL=https://admin.asetsafety.ac.in

# ---- Email Alerts (Optional - Resend) ----------------------------------------------------------------
RESEND_API_KEY=
LEAD_ALERT_FROM=ASET Admissions <no-reply@asetsafety.ac.in>
LEAD_ALERT_TO=admissions@asetsafety.ac.in
```

### Step 4.3: Install Dependencies & Build Next.js
```bash
npm install
npm run build
```

### Step 4.4: Create the Initial Admin User
Create your superadmin account to access `https://admin.asetsafety.ac.in`:
```bash
node --env-file=.env scripts/create-admin.mjs admin@asetsafety.ac.in "Administrator" "YourStrongAdminPassword"
```

### Step 4.5: (Optional) Import Initial Blog Articles
```bash
node --env-file=.env scripts/import-posts.mjs
```

---

## 5. Starting the Application with PM2

Run Next.js in production using `server.js`:
```bash
# Start with PM2 on port 3000
pm2 start server.js --name "asetsafety" -i max --env NODE_ENV=production

# Configure PM2 to start automatically on server reboot:
pm2 startup
# (Run the sudo command output by the above command)
pm2 save
```

Verify PM2 status:
```bash
pm2 status
pm2 logs asetsafety --lines 20
```

---

## 6. Apache VirtualHost & SSL Configuration

### Step 6.1: Apache VirtualHost (`/etc/apache2/sites-available/asetsafety.conf`)
Create the VirtualHost file:
```bash
sudo nano /etc/apache2/sites-available/asetsafety.conf
```
Paste the following configuration:
```apache
<VirtualHost *:80>
    ServerName asetsafety.ac.in
    ServerAlias www.asetsafety.ac.in admin.asetsafety.ac.in
    ServerAdmin webmaster@asetsafety.ac.in

    DocumentRoot /var/www/asetsafety

    <Directory /var/www/asetsafety>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
    </Directory>

    # Preserve host so proxy.ts can route admin.asetsafety.ac.in
    ProxyPreserveHost On
    ProxyRequests Off
    ProxyTimeout 300

    # Pass reverse proxy traffic to Next.js Node.js server
    ProxyPass /_next/webpack-hmr ws://127.0.0.1:3000/_next/webpack-hmr retry=0
    ProxyPassReverse /_next/webpack-hmr ws://127.0.0.1:3000/_next/webpack-hmr
    ProxyPass / http://127.0.0.1:3000/ retry=0
    ProxyPassReverse / http://127.0.0.1:3000/

    ErrorLog ${APACHE_LOG_DIR}/asetsafety-error.log
    CustomLog ${APACHE_LOG_DIR}/asetsafety-access.log combined
</VirtualHost>
```

Enable the site and reload Apache:
```bash
sudo a2ensite asetsafety.conf
sudo apache2ctl configtest
sudo systemctl reload apache2
```

### Step 6.2: Install Free SSL via Certbot (Let's Encrypt)
```bash
sudo apt-get install -y certbot python3-certbot-apache
sudo certbot --apache -d asetsafety.ac.in -d www.asetsafety.ac.in -d admin.asetsafety.ac.in
```
Certbot will automatically configure HTTPS redirect and SSL certificates for all 3 subdomains.

---

## 7. cPanel Deployment (Alternative)

If you are deploying on a cPanel / CloudLinux / LiteSpeed host:

1. **Create MySQL Database**:
   - Go to **cPanel → MySQL Databases**.
   - Create database (e.g. `cpaneluser_asetsafety`) and user with full privileges.
   - Go to **phpMyAdmin**, select your database, click **Import**, and upload `mysql/schema.sql`.

2. **Upload Files**:
   - Upload the project files to your domain directory (e.g., `public_html`).
   - Copy `.env.example` to `.env` in the root and fill in database credentials.

3. **Set Up Node.js in cPanel**:
   - Go to **cPanel → Setup Node.js App** (or **NodeJS Selector**).
   - Click **Create Application**:
     - **Node.js version**: 20.x or higher
     - **Application mode**: Production
     - **Application root**: `public_html` (or your folder)
     - **Application URL**: `asetsafety.ac.in`
     - **Application startup file**: `server.js`
   - Click **Create**.
   - Enter the virtual environment command shown at the top of the cPanel page into your SSH terminal.
   - Run:
     ```bash
     npm install
     npm run build
     node scripts/create-admin.mjs admin@asetsafety.ac.in "Administrator" "YourPassword"
     ```
   - Click **Restart Application** in cPanel.

4. **Subdomain for Admin**:
   - In **cPanel → Subdomains**, create `admin.asetsafety.ac.in`.
   - Set the Document Root of `admin.asetsafety.ac.in` to point to the exact same folder as the main application (`public_html`).
   - The included `.htaccess` and `proxy.ts` will automatically route admin traffic.

---

## 8. Maintenance & Updating Code

When deploying future updates:
```bash
cd /var/www/asetsafety
git pull origin main
npm install
npm run build
pm2 reload asetsafety
```
