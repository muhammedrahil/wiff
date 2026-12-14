import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Single-owner admin login. The password comes from ADMIN_PASSWORD and the
 * session cookie is an HMAC of ADMIN_SECRET, so the password itself is never stored
 * in the browser.
 */

export const ADMIN_COOKIE = "whiff_admin";
const SESSION_SECONDS = 60 * 60 * 12;

function secrets() {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SECRET;
  return password && secret ? { password, secret } : null;
}

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function sign(secret: string) {
  return createHmac("sha256", secret).update("whiff-admin-session").digest("hex");
}

export function adminConfigured() {
  return secrets() !== null;
}

export function checkAdminPassword(input: string) {
  const config = secrets();
  if (!config) return false;
  return timingSafeEqual(digest(input), digest(config.password));
}

export function adminSessionToken() {
  const config = secrets();
  return config ? sign(config.secret) : null;
}

export async function isAdminRequest() {
  const token = adminSessionToken();
  if (!token) return false;
  const stored = (await cookies()).get(ADMIN_COOKIE)?.value;
  return !!stored && timingSafeEqual(digest(stored), digest(token));
}

export const adminCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_SECONDS,
};
