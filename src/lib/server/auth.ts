import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { db, type UserRow } from "@/lib/server/db";

/*
 * Accounts on the site: passwords hashed with scrypt (never stored as typed), and a login that
 * lasts 30 days, held in an http-only cookie. The cookie carries a random token; the database
 * keeps only its SHA-256 hash, so a copy of the database cannot be used to log in.
 */

const scryptAsync = promisify(scrypt) as (password: string, salt: Buffer, keylen: number, options: { N: number; r: number; p: number }) => Promise<Buffer>;
const COST = { N: 16384, r: 8, p: 1 };
const COOKIE = "drd_session";
const DAYS = 30;

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64, COST);
  return `scrypt$${COST.N}$${COST.r}$${COST.p}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [kind, N, r, p, salt, hash] = stored.split("$");
  if (kind !== "scrypt") return false;
  const expected = Buffer.from(hash, "base64");
  const actual = await scryptAsync(password, Buffer.from(salt, "base64"), expected.length, { N: Number(N), r: Number(r), p: Number(p) });
  return timingSafeEqual(actual, expected);
}

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

/** Logs the member in: a new session, and its token in the cookie. */
export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = Date.now() + DAYS * 24 * 60 * 60 * 1000;
  db().prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(sha256(token), userId, expires);
  db().prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expires),
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) db().prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
  jar.delete(COOKIE);
}

export type Member = Pick<UserRow, "id" | "name" | "email" | "phone" | "craft">;

/** The member logged in on this request, if any. */
export async function currentMember(): Promise<Member | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const row = db()
    .prepare("SELECT u.id, u.name, u.email, u.phone, u.craft FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?")
    .get(sha256(token), Date.now()) as Member | undefined;
  return row ?? null;
}

/*
 * A simple brake on guessing passwords: at most 8 failed logins per email (and per address) in
 * 15 minutes. Kept in memory, which is enough for a single server.
 */
const WINDOW = 15 * 60 * 1000;
const LIMIT = 8;
const failures = new Map<string, number[]>();

export function tooManyAttempts(keys: string[]) {
  const now = Date.now();
  return keys.some((k) => (failures.get(k) ?? []).filter((t) => now - t < WINDOW).length >= LIMIT);
}

export function noteFailure(keys: string[]) {
  const now = Date.now();
  for (const k of keys) failures.set(k, [...(failures.get(k) ?? []).filter((t) => now - t < WINDOW), now]);
}
