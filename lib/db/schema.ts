import { sql } from "drizzle-orm";
import {
  bigint,
  char,
  date,
  datetime,
  decimal,
  index,
  int,
  json,
  longtext,
  mysqlEnum,
  mysqlTable,
  text,
  tinyint,
  varchar,
} from "drizzle-orm/mysql-core";

// -----------------------------------------------------------------------------
// 1. Authentication (Self-contained, replacing Supabase auth.users)
// -----------------------------------------------------------------------------
export const users = mysqlTable(
  "users",
  {
    id: char("id", { length: 36 }).primaryKey(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }),
    emailConfirmedAt: datetime("email_confirmed_at", { mode: "string", fsp: 3 }),
    bannedUntil: datetime("banned_until", { mode: "string", fsp: 3 }),
    invitedAt: datetime("invited_at", { mode: "string", fsp: 3 }),
    rawUserMetaData: json("raw_user_meta_data"),
    rawAppMetaData: json("raw_app_meta_data"),
    createdAt: datetime("created_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
    updatedAt: datetime("updated_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)`),
  },
  (table) => [index("idx_users_email").on(table.email)],
);

export const authTokens = mysqlTable(
  "auth_tokens",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    userId: char("user_id", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 255 }).notNull().unique(),
    type: mysqlEnum("type", ["invite", "recovery"]).notNull(),
    expiresAt: datetime("expires_at", { mode: "string", fsp: 3 }).notNull(),
    usedAt: datetime("used_at", { mode: "string", fsp: 3 }),
    createdAt: datetime("created_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
  },
  (table) => [index("idx_auth_tokens_hash").on(table.tokenHash)],
);

// -----------------------------------------------------------------------------
// 2. Staff Profiles
// -----------------------------------------------------------------------------
export const staffRoleEnum = ["admin", "editor", "counsellor"] as const;
export type StaffRole = (typeof staffRoleEnum)[number];

export const profiles = mysqlTable(
  "profiles",
  {
    id: char("id", { length: 36 })
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 255 }).notNull(),
    fullName: varchar("full_name", { length: 255 }),
    role: mysqlEnum("role", staffRoleEnum).notNull().default("counsellor"),
    active: tinyint("active").notNull().default(1),
    createdAt: datetime("created_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
    lastSeenAt: datetime("last_seen_at", { mode: "string", fsp: 3 }),
  },
  (table) => [
    index("idx_profiles_email").on(table.email),
    index("idx_profiles_role_active").on(table.role, table.active),
  ],
);

// -----------------------------------------------------------------------------
// 3. Analytics: Visitors, Sessions, Events
// -----------------------------------------------------------------------------
export const visitors = mysqlTable("visitors", {
  id: char("id", { length: 36 }).primaryKey(),
  firstSeenAt: datetime("first_seen_at", { mode: "string", fsp: 3 })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP(3)`),
  lastSeenAt: datetime("last_seen_at", { mode: "string", fsp: 3 })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP(3)`),
  firstChannel: varchar("first_channel", { length: 100 }),
  firstSource: varchar("first_source", { length: 255 }),
  sessions: int("sessions").notNull().default(0),
});

export const sessions = mysqlTable(
  "sessions",
  {
    id: char("id", { length: 36 }).primaryKey(),
    visitorId: char("visitor_id", { length: 36 })
      .notNull()
      .references(() => visitors.id, { onDelete: "cascade" }),
    startedAt: datetime("started_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
    lastSeenAt: datetime("last_seen_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
    isNewVisitor: tinyint("is_new_visitor").notNull().default(0),
    landingPage: varchar("landing_page", { length: 500 }),
    exitPage: varchar("exit_page", { length: 500 }),
    referrer: text("referrer"),
    referrerHost: varchar("referrer_host", { length: 255 }),
    channel: varchar("channel", { length: 100 }).notNull().default("Direct"),
    source: varchar("source", { length: 255 }),
    medium: varchar("medium", { length: 100 }),
    campaign: varchar("campaign", { length: 255 }),
    term: varchar("term", { length: 255 }),
    content: varchar("content", { length: 255 }),
    device: varchar("device", { length: 50 }),
    browser: varchar("browser", { length: 100 }),
    os: varchar("os", { length: 100 }),
    country: varchar("country", { length: 10 }),
    region: varchar("region", { length: 100 }),
    city: varchar("city", { length: 100 }),
    pageviews: int("pageviews").notNull().default(0),
    engagedMs: bigint("engaged_ms", { mode: "number" }).notNull().default(0),
  },
  (table) => [
    index("idx_sessions_started_at").on(table.startedAt),
    index("idx_sessions_visitor").on(table.visitorId),
    index("idx_sessions_campaign").on(table.campaign),
  ],
);

export const events = mysqlTable(
  "events",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    at: datetime("at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
    visitorId: char("visitor_id", { length: 36 }),
    sessionId: char("session_id", { length: 36 }).references(() => sessions.id, {
      onDelete: "cascade",
    }),
    type: varchar("type", { length: 50 }).notNull(),
    name: varchar("name", { length: 100 }),
    path: varchar("path", { length: 500 }),
    department: varchar("department", { length: 100 }),
    label: varchar("label", { length: 255 }),
    meta: json("meta").notNull().default(sql`('{}')`),
  },
  (table) => [
    index("idx_events_at").on(table.at),
    index("idx_events_type_at").on(table.type, table.at),
    index("idx_events_session").on(table.sessionId),
    index("idx_events_type_dept_at").on(table.type, table.department, table.at),
  ],
);

// -----------------------------------------------------------------------------
// 4. Leads & Lead Activity
// -----------------------------------------------------------------------------
export const leadStatusEnum = [
  "new",
  "contacted",
  "qualified",
  "admitted",
  "not_interested",
  "spam",
] as const;
export type LeadStatus = (typeof leadStatusEnum)[number];

export const leads = mysqlTable(
  "leads",
  {
    id: char("id", { length: 36 }).primaryKey(),
    createdAt: datetime("created_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
    updatedAt: datetime("updated_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)`),
    form: varchar("form", { length: 50 }).notNull(),
    name: varchar("name", { length: 255 }),
    email: varchar("email", { length: 255 }),
    phone: varchar("phone", { length: 50 }),
    course: varchar("course", { length: 255 }),
    department: varchar("department", { length: 100 }),
    campus: varchar("campus", { length: 100 }),
    message: text("message"),
    data: json("data").notNull().default(sql`('{}')`),
    files: json("files").notNull().default(sql`('[]')`),
    status: mysqlEnum("status", leadStatusEnum).notNull().default("new"),
    statusChangedAt: datetime("status_changed_at", { mode: "string", fsp: 3 }),
    assignedTo: char("assigned_to", { length: 36 }).references(() => profiles.id, {
      onDelete: "set null",
    }),
    visitorId: char("visitor_id", { length: 36 }),
    sessionId: char("session_id", { length: 36 }),
    channel: varchar("channel", { length: 100 }),
    source: varchar("source", { length: 255 }),
    medium: varchar("medium", { length: 100 }),
    campaign: varchar("campaign", { length: 255 }),
    term: varchar("term", { length: 255 }),
    content: varchar("content", { length: 255 }),
    referrer: text("referrer"),
    landingPage: varchar("landing_page", { length: 500 }),
    page: varchar("page", { length: 500 }),
    device: varchar("device", { length: 50 }),
    country: varchar("country", { length: 10 }),
    region: varchar("region", { length: 100 }),
    city: varchar("city", { length: 100 }),
  },
  (table) => [
    index("idx_leads_created_at").on(table.createdAt),
    index("idx_leads_status").on(table.status),
    index("idx_leads_form").on(table.form),
    index("idx_leads_department").on(table.department),
    index("idx_leads_assigned").on(table.assignedTo),
    index("idx_leads_phone_created").on(table.phone, table.createdAt),
    index("idx_leads_session_created").on(table.sessionId, table.createdAt),
    index("idx_leads_campaign").on(table.campaign),
  ],
);

export const leadActivity = mysqlTable(
  "lead_activity",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    leadId: char("lead_id", { length: 36 })
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    at: datetime("at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
    actor: char("actor", { length: 36 }).references(() => profiles.id, {
      onDelete: "set null",
    }),
    kind: varchar("kind", { length: 50 }).notNull(),
    body: text("body"),
    fromStatus: mysqlEnum("from_status", leadStatusEnum),
    toStatus: mysqlEnum("to_status", leadStatusEnum),
  },
  (table) => [index("idx_lead_activity_lead").on(table.leadId, table.at)],
);

// -----------------------------------------------------------------------------
// 5. Content & Media Library
// -----------------------------------------------------------------------------
export const postStatusEnum = ["draft", "published"] as const;
export type PostStatus = (typeof postStatusEnum)[number];

export const posts = mysqlTable(
  "posts",
  {
    id: char("id", { length: 36 }).primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    title: varchar("title", { length: 255 }).notNull(),
    excerpt: text("excerpt"),
    category: varchar("category", { length: 100 }),
    tags: json("tags").notNull().default(sql`('[]')`),
    dek: text("dek"),
    bodyHtml: longtext("body_html"),
    blocks: json("blocks"),
    coverUrl: text("cover_url"),
    coverAlt: text("cover_alt"),
    authorName: varchar("author_name", { length: 100 }).default("ASET College"),
    status: mysqlEnum("status", postStatusEnum).notNull().default("draft"),
    publishedAt: datetime("published_at", { mode: "string", fsp: 3 }),
    seoTitle: varchar("seo_title", { length: 255 }),
    seoDescription: text("seo_description"),
    readingMinutes: int("reading_minutes"),
    sourceUrl: text("source_url"),
    createdAt: datetime("created_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
    updatedAt: datetime("updated_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)`),
    createdBy: char("created_by", { length: 36 }).references(() => profiles.id, {
      onDelete: "set null",
    }),
    updatedBy: char("updated_by", { length: 36 }).references(() => profiles.id, {
      onDelete: "set null",
    }),
  },
  (table) => [
    index("idx_posts_published").on(table.status, table.publishedAt),
    index("idx_posts_updated").on(table.updatedAt),
  ],
);

export const media = mysqlTable(
  "media",
  {
    id: char("id", { length: 36 }).primaryKey(),
    bucket: varchar("bucket", { length: 100 }).notNull().default("media"),
    path: varchar("path", { length: 500 }).notNull().unique(),
    url: varchar("url", { length: 1000 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    mime: varchar("mime", { length: 100 }),
    size: bigint("size", { mode: "number" }),
    width: int("width"),
    height: int("height"),
    alt: text("alt"),
    uploadedBy: char("uploaded_by", { length: 36 }).references(() => profiles.id, {
      onDelete: "set null",
    }),
    createdAt: datetime("created_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
  },
  (table) => [index("idx_media_created").on(table.createdAt)],
);

// -----------------------------------------------------------------------------
// 6. Ad Spend & Audit Logging
// -----------------------------------------------------------------------------
export const adSpend = mysqlTable(
  "ad_spend",
  {
    id: char("id", { length: 36 }).primaryKey(),
    periodStart: date("period_start", { mode: "string" }).notNull(),
    periodEnd: date("period_end", { mode: "string" }).notNull(),
    channel: varchar("channel", { length: 100 }).notNull(),
    campaign: varchar("campaign", { length: 255 }),
    amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
    notes: text("notes"),
    createdBy: char("created_by", { length: 36 }).references(() => profiles.id, {
      onDelete: "set null",
    }),
    createdAt: datetime("created_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
  },
  (table) => [index("idx_ad_spend_period").on(table.periodStart, table.periodEnd)],
);

export const auditLog = mysqlTable(
  "audit_log",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    at: datetime("at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
    actor: char("actor", { length: 36 }).references(() => profiles.id, {
      onDelete: "set null",
    }),
    action: varchar("action", { length: 100 }).notNull(),
    entity: varchar("entity", { length: 100 }),
    entityId: varchar("entity_id", { length: 255 }),
    meta: json("meta").notNull().default(sql`('{}')`),
  },
  (table) => [index("idx_audit_at").on(table.at)],
);

// -----------------------------------------------------------------------------
// 7. Live Classes (Google Meet Integration)
// -----------------------------------------------------------------------------
export const liveClassStatusEnum = ["LIVE", "ENDED"] as const;
export type LiveClassStatus = (typeof liveClassStatusEnum)[number];

export const liveClasses = mysqlTable(
  "live_classes",
  {
    id: char("id", { length: 36 }).primaryKey(),
    title: varchar("title", { length: 255 }).notNull().default("Live Session"),
    meetingUri: varchar("meeting_uri", { length: 500 }).notNull(),
    spaceName: varchar("space_name", { length: 255 }).notNull(),
    status: mysqlEnum("status", liveClassStatusEnum).notNull().default("LIVE"),
    createdAt: datetime("created_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
    endedAt: datetime("ended_at", { mode: "string", fsp: 3 }),
  },
  (table) => [index("idx_live_classes_status_created").on(table.status, table.createdAt)],
);

export const liveClassJoins = mysqlTable(
  "live_class_joins",
  {
    id: bigint("id", { mode: "number" }).autoincrement().primaryKey(),
    classId: char("class_id", { length: 36 })
      .notNull()
      .references(() => liveClasses.id, { onDelete: "cascade" }),
    userId: char("user_id", { length: 36 }).references(() => users.id, {
      onDelete: "set null",
    }),
    userEmail: varchar("user_email", { length: 255 }),
    joinedAt: datetime("joined_at", { mode: "string", fsp: 3 })
      .notNull()
      .default(sql`CURRENT_TIMESTAMP(3)`),
  },
  (table) => [index("idx_live_class_joins_class").on(table.classId, table.joinedAt)],
);
