-- ==============================================================================
-- ASET College: MySQL 8.0+ Schema Migration
-- ==============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------------------------
-- 1. Authentication (Self-contained, replacing Supabase auth.users)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NULL,
  email_confirmed_at DATETIME(3) NULL,
  banned_until DATETIME(3) NULL,
  invited_at DATETIME(3) NULL,
  raw_user_meta_data JSON NULL,
  raw_app_meta_data JSON NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS auth_tokens (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id CHAR(36) NOT NULL,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  type ENUM('invite', 'recovery') NOT NULL,
  expires_at DATETIME(3) NOT NULL,
  used_at DATETIME(3) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_auth_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 2. Staff Profiles
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profiles (
  id CHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NULL,
  role ENUM('admin', 'editor', 'counsellor') NOT NULL DEFAULT 'counsellor',
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  last_seen_at DATETIME(3) NULL,
  CONSTRAINT fk_profiles_user FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_profiles_role_active ON profiles(role, active);

-- ------------------------------------------------------------------------------
-- 3. Analytics: Visitors, Sessions, Events
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS visitors (
  id CHAR(36) NOT NULL PRIMARY KEY,
  first_seen_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  last_seen_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  first_channel VARCHAR(100) NULL,
  first_source VARCHAR(255) NULL,
  sessions INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  id CHAR(36) NOT NULL PRIMARY KEY,
  visitor_id CHAR(36) NOT NULL,
  started_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  last_seen_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  is_new_visitor TINYINT(1) NOT NULL DEFAULT 0,
  landing_page VARCHAR(500) NULL,
  exit_page VARCHAR(500) NULL,
  referrer TEXT NULL,
  referrer_host VARCHAR(255) NULL,
  channel VARCHAR(100) NOT NULL DEFAULT 'Direct',
  source VARCHAR(255) NULL,
  medium VARCHAR(100) NULL,
  campaign VARCHAR(255) NULL,
  term VARCHAR(255) NULL,
  content VARCHAR(255) NULL,
  device VARCHAR(50) NULL,
  browser VARCHAR(100) NULL,
  os VARCHAR(100) NULL,
  country VARCHAR(10) NULL,
  region VARCHAR(100) NULL,
  city VARCHAR(100) NULL,
  pageviews INT NOT NULL DEFAULT 0,
  engaged_ms BIGINT NOT NULL DEFAULT 0,
  CONSTRAINT fk_sessions_visitor FOREIGN KEY (visitor_id) REFERENCES visitors(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_sessions_started_at ON sessions(started_at);
CREATE INDEX idx_sessions_visitor ON sessions(visitor_id);
CREATE INDEX idx_sessions_campaign ON sessions(campaign);

CREATE TABLE IF NOT EXISTS events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  visitor_id CHAR(36) NULL,
  session_id CHAR(36) NULL,
  type VARCHAR(50) NOT NULL,
  name VARCHAR(100) NULL,
  path VARCHAR(500) NULL,
  department VARCHAR(100) NULL,
  label VARCHAR(255) NULL,
  meta JSON NOT NULL,
  CONSTRAINT fk_events_session FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_events_at ON events(at);
CREATE INDEX idx_events_type_at ON events(type, at);
CREATE INDEX idx_events_session ON events(session_id);
CREATE INDEX idx_events_type_dept_at ON events(type, department, at);

-- ------------------------------------------------------------------------------
-- 4. Leads & Lead Activity
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS leads (
  id CHAR(36) NOT NULL PRIMARY KEY,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  form VARCHAR(50) NOT NULL,
  name VARCHAR(255) NULL,
  email VARCHAR(255) NULL,
  phone VARCHAR(50) NULL,
  course VARCHAR(255) NULL,
  department VARCHAR(100) NULL,
  campus VARCHAR(100) NULL,
  message TEXT NULL,
  data JSON NOT NULL,
  files JSON NOT NULL,
  status ENUM('new', 'contacted', 'qualified', 'admitted', 'not_interested', 'spam') NOT NULL DEFAULT 'new',
  status_changed_at DATETIME(3) NULL,
  assigned_to CHAR(36) NULL,
  visitor_id CHAR(36) NULL,
  session_id CHAR(36) NULL,
  channel VARCHAR(100) NULL,
  source VARCHAR(255) NULL,
  medium VARCHAR(100) NULL,
  campaign VARCHAR(255) NULL,
  term VARCHAR(255) NULL,
  content VARCHAR(255) NULL,
  referrer TEXT NULL,
  landing_page VARCHAR(500) NULL,
  page VARCHAR(500) NULL,
  device VARCHAR(50) NULL,
  country VARCHAR(10) NULL,
  region VARCHAR(100) NULL,
  city VARCHAR(100) NULL,
  CONSTRAINT fk_leads_assigned FOREIGN KEY (assigned_to) REFERENCES profiles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_form ON leads(form);
CREATE INDEX idx_leads_department ON leads(department);
CREATE INDEX idx_leads_assigned ON leads(assigned_to);
CREATE INDEX idx_leads_phone_created ON leads(phone, created_at DESC);
CREATE INDEX idx_leads_session_created ON leads(session_id, created_at DESC);
CREATE INDEX idx_leads_campaign ON leads(campaign);

CREATE TABLE IF NOT EXISTS lead_activity (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  lead_id CHAR(36) NOT NULL,
  at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actor CHAR(36) NULL,
  kind VARCHAR(50) NOT NULL,
  body TEXT NULL,
  from_status ENUM('new', 'contacted', 'qualified', 'admitted', 'not_interested', 'spam') NULL,
  to_status ENUM('new', 'contacted', 'qualified', 'admitted', 'not_interested', 'spam') NULL,
  CONSTRAINT fk_activity_lead FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
  CONSTRAINT fk_activity_actor FOREIGN KEY (actor) REFERENCES profiles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_lead_activity_lead ON lead_activity(lead_id, at DESC);

-- ------------------------------------------------------------------------------
-- 5. Content & Media Library
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS posts (
  id CHAR(36) NOT NULL PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  excerpt TEXT NULL,
  category VARCHAR(100) NULL,
  tags JSON NOT NULL,
  dek TEXT NULL,
  body_html LONGTEXT NULL,
  blocks JSON NULL,
  cover_url TEXT NULL,
  cover_alt TEXT NULL,
  author_name VARCHAR(100) DEFAULT 'ASET College',
  status ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  published_at DATETIME(3) NULL,
  seo_title VARCHAR(255) NULL,
  seo_description TEXT NULL,
  reading_minutes INT NULL,
  source_url TEXT NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  created_by CHAR(36) NULL,
  updated_by CHAR(36) NULL,
  CONSTRAINT fk_posts_created_by FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL,
  CONSTRAINT fk_posts_updated_by FOREIGN KEY (updated_by) REFERENCES profiles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_posts_published ON posts(status, published_at DESC);
CREATE INDEX idx_posts_updated ON posts(updated_at DESC);

CREATE TABLE IF NOT EXISTS media (
  id CHAR(36) NOT NULL PRIMARY KEY,
  bucket VARCHAR(100) NOT NULL DEFAULT 'media',
  path VARCHAR(500) NOT NULL UNIQUE,
  url VARCHAR(1000) NOT NULL,
  name VARCHAR(255) NOT NULL,
  mime VARCHAR(100) NULL,
  size BIGINT NULL,
  width INT NULL,
  height INT NULL,
  alt TEXT NULL,
  uploaded_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_media_uploaded_by FOREIGN KEY (uploaded_by) REFERENCES profiles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_media_created ON media(created_at DESC);

-- ------------------------------------------------------------------------------
-- 6. Ad Spend & Audit Logging
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ad_spend (
  id CHAR(36) NOT NULL PRIMARY KEY,
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  channel VARCHAR(100) NOT NULL,
  campaign VARCHAR(255) NULL,
  amount DECIMAL(12, 2) NOT NULL,
  notes TEXT NULL,
  created_by CHAR(36) NULL,
  created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_ad_spend_created_by FOREIGN KEY (created_by) REFERENCES profiles(id) ON DELETE SET NULL,
  CONSTRAINT chk_ad_spend_amount CHECK (amount >= 0),
  CONSTRAINT chk_ad_spend_period CHECK (period_end >= period_start)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_ad_spend_period ON ad_spend(period_start, period_end);

CREATE TABLE IF NOT EXISTS audit_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  actor CHAR(36) NULL,
  action VARCHAR(100) NOT NULL,
  entity VARCHAR(100) NULL,
  entity_id VARCHAR(255) NULL,
  meta JSON NOT NULL,
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor) REFERENCES profiles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_audit_at ON audit_log(at DESC);

SET FOREIGN_KEY_CHECKS = 1;
