import "server-only";
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import bcrypt from "bcryptjs";
import { and, eq, gt, lt, or } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { adminUsers, loginAttempts, sessions } from "@/db/schema";

export const SESSION_COOKIE = "bss_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 8; // 8 hours
const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

export type AdminUser = { id: string; username: string; email: string };

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function getClientIp(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return h.get("x-real-ip") || "local";
}

export async function createSession(userId: string): Promise<void> {
  const db = await getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(sessions).values({ id: hashToken(token), userId, expiresAt });
  // Clean up expired sessions
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  }
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const rows = await db
    .select({ id: adminUsers.id, username: adminUsers.username, email: adminUsers.email })
    .from(sessions)
    .innerJoin(adminUsers, eq(adminUsers.id, sessions.userId))
    .where(and(eq(sessions.id, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  return rows[0] ?? null;
}

/** Throws when the caller is not an authenticated admin. Use in every admin action / route. */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) throw new Error("UNAUTHORIZED");
  return admin;
}

async function attemptKey(ip: string, identifier: string) {
  return `${ip}:${identifier.toLowerCase().slice(0, 80)}`;
}

export async function loginWithCredentials(
  identifierRaw: string,
  password: string,
): Promise<{ ok: true } | { ok: false; error: "locked" | "invalid"; minutes?: number }> {
  const identifier = identifierRaw.trim();
  if (!identifier || !password) return { ok: false, error: "invalid" };

  const db = await getDb();
  const ip = await getClientIp();
  const key = await attemptKey(ip, identifier);

  const existing = await db.select().from(loginAttempts).where(eq(loginAttempts.key, key)).limit(1);
  const record = existing[0];
  if (record?.lockedUntil && record.lockedUntil.getTime() > Date.now()) {
    const minutes = Math.max(1, Math.ceil((record.lockedUntil.getTime() - Date.now()) / 60000));
    return { ok: false, error: "locked", minutes };
  }

  const found = await db
    .select()
    .from(adminUsers)
    .where(or(eq(adminUsers.username, identifier), eq(adminUsers.email, identifier.toLowerCase())))
    .limit(1);
  const user = found[0];

  const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;

  if (!user || !valid) {
    const attempts = (record && record.attempts < MAX_ATTEMPTS ? record.attempts : 0) + 1;
    const lockedUntil = attempts >= MAX_ATTEMPTS ? new Date(Date.now() + LOCK_MINUTES * 60000) : null;
    await db
      .insert(loginAttempts)
      .values({ key, attempts: lockedUntil ? 0 : attempts, lockedUntil, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: loginAttempts.key,
        set: { attempts: lockedUntil ? 0 : attempts, lockedUntil, updatedAt: new Date() },
      });
    return { ok: false, error: "invalid" };
  }

  await db.delete(loginAttempts).where(eq(loginAttempts.key, key));
  await db.update(adminUsers).set({ lastLoginAt: new Date() }).where(eq(adminUsers.id, user.id));
  await createSession(user.id);
  return { ok: true };
}
