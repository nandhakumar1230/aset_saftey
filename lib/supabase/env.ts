/** Database & Auth settings. */
import { isDbConfigured, AUTH_COOKIE as JWT_COOKIE } from "@/lib/db/env";

export const isConfigured = isDbConfigured;
export const supabaseConfigured = isDbConfigured;
export const serviceConfigured = isDbConfigured;

export const SUPABASE_URL = "";
export const SUPABASE_PUBLISHABLE_KEY = "";
export const SUPABASE_PROXY_PATH = "/sb";
export const MEDIA_PATH = "/files/";

export const AUTH_COOKIE = JWT_COOKIE;

/** Proxy url rewrite: files are served directly from /files/ */
export const viaProxy = (url: string) => url;
