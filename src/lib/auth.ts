import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getAuthSecret } from "./env";
import { getDb } from "./db";
import { isSupabaseMode, getSupabaseAdmin } from "./supabase";
import {
  hashPassword,
  verifyPassword,
  needsPasswordRehash,
} from "./password";
import type { UserSession } from "@/types";

export { hashPassword, verifyPassword, needsPasswordRehash };

const SESSION_COOKIE_NAME = "xyz_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

interface TokenPayload {
  jti: string;
  sub: string;
  role: "customer" | "admin";
  exp: number;
}

function buildSignedTokenPayload(user: UserSession): {
  jti: string;
  now: Date;
  expiresAt: string;
  token: string;
} {
  const jti = crypto.randomUUID();
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + SESSION_MAX_AGE_SECONDS * 1000
  ).toISOString();

  const payload: TokenPayload = {
    jti,
    sub: user.id,
    role: user.role,
    exp: Math.floor(now.getTime() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return { jti, now, expiresAt, token: `${encoded}.${sig}` };
}

function decodeAndVerifyTokenSignature(
  token: string | undefined
): TokenPayload | null {
  if (!token) return null;
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  try {
    const expectedSig = crypto
      .createHmac("sha256", getAuthSecret())
      .update(encoded)
      .digest("base64url");
    const sigBuf = Buffer.from(sig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (sigBuf.length !== expectedBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as TokenPayload;
    if (
      !payload.jti ||
      !payload.sub ||
      !payload.exp ||
      payload.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function createSessionRecord(
  user: UserSession,
  meta?: { ipAddress?: string; userAgent?: string }
): string {
  const db = getDb();
  const { jti, now, expiresAt, token } = buildSignedTokenPayload(user);

  db.prepare(
    `INSERT INTO sessions (id, user_id, expires_at, revoked_at, ip_address, user_agent, created_at)
     VALUES (?, ?, ?, NULL, ?, ?, ?)`
  ).run(
    jti,
    user.id,
    expiresAt,
    (meta?.ipAddress || "").slice(0, 64),
    (meta?.userAgent || "").slice(0, 200),
    now.toISOString()
  );

  return token;
}

export async function createSessionRecordAsync(
  user: UserSession,
  meta?: { ipAddress?: string; userAgent?: string }
): Promise<string> {
  if (!isSupabaseMode()) {
    return createSessionRecord(user, meta);
  }
  const sb = getSupabaseAdmin();
  const { jti, now, expiresAt, token } = buildSignedTokenPayload(user);
  const { error } = await sb.from("sessions").insert({
    id: jti,
    user_id: user.id,
    expires_at: expiresAt,
    revoked_at: null,
    ip_address: (meta?.ipAddress || "").slice(0, 64),
    user_agent: (meta?.userAgent || "").slice(0, 200),
    created_at: now.toISOString(),
  });
  if (error) {
    throw new Error(`Failed to persist session: ${error.message}`);
  }
  return token;
}

export function verifySessionToken(
  token: string | undefined
): UserSession | null {
  const payload = decodeAndVerifyTokenSignature(token);
  if (!payload) return null;

  try {
    const db = getDb();
    const row = db
      .prepare(
        `SELECT s.id AS jti, s.expires_at, s.revoked_at,
                c.id, c.name, c.email, c.phone, c.role, c.email_verified
         FROM sessions s
         JOIN customers c ON c.id = s.user_id
         WHERE s.id = ? AND s.user_id = ?`
      )
      .get(payload.jti, payload.sub) as
      | {
          jti: string;
          expires_at: string;
          revoked_at: string | null;
          id: string;
          name: string;
          email: string;
          phone: string;
          role: "customer" | "admin";
          email_verified: number;
        }
      | undefined;

    if (!row || row.revoked_at) return null;
    if (new Date(row.expires_at).getTime() <= Date.now()) return null;

    return {
      id: row.id,
      jti: row.jti,
      name: row.name,
      email: row.email,
      phone: row.phone,
      role: row.role,
      emailVerified: Boolean(row.email_verified),
    };
  } catch {
    return null;
  }
}

export async function verifySessionTokenAsync(
  token: string | undefined
): Promise<UserSession | null> {
  if (!isSupabaseMode()) {
    return verifySessionToken(token);
  }
  const payload = decodeAndVerifyTokenSignature(token);
  if (!payload) return null;

  try {
    const sb = getSupabaseAdmin();
    const { data: sess } = await sb
      .from("sessions")
      .select("id, user_id, expires_at, revoked_at")
      .eq("id", payload.jti)
      .eq("user_id", payload.sub)
      .maybeSingle();

    if (!sess || sess.revoked_at) return null;
    if (new Date(sess.expires_at).getTime() <= Date.now()) return null;

    const { data: cust } = await sb
      .from("customers")
      .select("id, name, email, phone, role, email_verified")
      .eq("id", payload.sub)
      .maybeSingle();

    if (!cust) return null;

    return {
      id: cust.id,
      jti: sess.id,
      name: cust.name,
      email: cust.email,
      phone: cust.phone || "",
      role: cust.role,
      emailVerified: Boolean(cust.email_verified),
    };
  } catch {
    return null;
  }
}

export function revokeSessionByToken(token: string | undefined): void {
  if (!token) return;
  const user = verifySessionToken(token);
  if (!user?.jti) return;
  const db = getDb();
  db.prepare("UPDATE sessions SET revoked_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    user.jti
  );
}

export async function revokeSessionByTokenAsync(
  token: string | undefined
): Promise<void> {
  if (!token) return;
  if (!isSupabaseMode()) {
    revokeSessionByToken(token);
    return;
  }
  const user = await verifySessionTokenAsync(token);
  if (!user?.jti) return;
  const sb = getSupabaseAdmin();
  await sb
    .from("sessions")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", user.jti);
}

export function revokeAllUserSessions(userId: string): void {
  const db = getDb();
  db.prepare(
    "UPDATE sessions SET revoked_at = ? WHERE user_id = ? AND revoked_at IS NULL"
  ).run(new Date().toISOString(), userId);
}

export async function getCurrentUser(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionTokenAsync(token);
}

export async function getRawSessionToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value;
}

export async function requireAdmin(): Promise<UserSession | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return null;
  return user;
}

export function getSessionCookieConfig(token: string) {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: process.env.NODE_ENV === "production",
  };
}

export function getClearSessionCookieConfig() {
  return {
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
    secure: process.env.NODE_ENV === "production",
  };
}

export function generateHighEntropyToken(): {
  token: string;
  tokenHash: string;
} {
  const token = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  return { token, tokenHash };
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token, "utf8").digest("hex");
}

export function timingSafeEqualHex(aHex: string, bHex: string): boolean {
  try {
    const a = Buffer.from(aHex, "hex");
    const b = Buffer.from(bHex, "hex");
    return a.length > 0 && a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
