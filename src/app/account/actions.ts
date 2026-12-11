"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { allCrafts, site } from "@/data/site";
import { currentMember, endSession, hashPassword, noteFailure, startSession, tooManyAttempts, verifyPassword } from "@/lib/server/auth";
import { NoDatabase, one, run, type UserRow } from "@/lib/server/db";
import { reviewAndRecord, sheetReady } from "@/lib/server/sheet";
import { isMemberUpload, uploadMode } from "@/lib/server/uploads";
import { UPLOAD, type Attached } from "@/lib/uploads";

/* Register, log in, log out, and write to the team: the site's account actions. */

export type FormState = { error?: string; fields?: Record<string, string> };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s-]{7,18}$/;
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const isCraft = (c: string) => (allCrafts as readonly string[]).includes(c);
/** Only paths on this site, so a link can't send someone elsewhere after logging in. */
const safeNext = (n: string) => (n.startsWith("/") && !n.startsWith("//") ? n : "/account");
/** Said when the site is online but its database isn't set up yet (see db.ts). */
const ACCOUNTS_OFF = `Accounts are being switched on. Please try again a little later, or write to ${site.email}.`;

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const name = text(form, "name");
  const email = text(form, "email").toLowerCase();
  const phone = text(form, "phone");
  const craft = text(form, "craft");
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  const fields = { name, email, phone, craft };

  if (name.length < 2 || name.length > 80) return { error: "Please enter your full name.", fields };
  if (!EMAIL.test(email) || email.length > 160) return { error: "Please enter a valid email address.", fields };
  if (phone && !PHONE.test(phone)) return { error: "Please enter a valid phone number, or leave it empty.", fields };
  if (craft && !isCraft(craft)) return { error: "Please choose your craft from the list.", fields };
  if (password.length < 8) return { error: "Your password needs at least 8 characters.", fields };
  if (password.length > 200) return { error: "Please choose a shorter password.", fields };
  if (password !== confirm) return { error: "The two passwords don't match.", fields };
  if (form.get("agree") !== "on") return { error: "Please accept the Disclaimer & Confidentiality Policy.", fields };
  try {
    if (await one("SELECT 1 AS taken FROM users WHERE email = ?", email)) {
      return { error: "There is already an account with this email. Please log in instead.", fields };
    }
    const hash = await hashPassword(password);
    const added = await one<{ id: number }>(
      "INSERT INTO users (name, email, phone, craft, password_hash) VALUES (?, ?, ?, ?, ?) RETURNING id",
      name,
      email,
      phone || null,
      craft || null,
      hash,
    );
    await startSession(Number(added!.id));
  } catch (e) {
    if (e instanceof NoDatabase) return { error: ACCOUNTS_OFF, fields };
    throw e;
  }
  // On to where they were headed (for example, to send a message they had typed), as a new member
  const next = safeNext(text(form, "next"));
  const [path, hash_] = next.split("#");
  redirect(`${path}${path.includes("?") ? "&" : "?"}welcome=1${hash_ ? `#${hash_}` : ""}`);
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = safeNext(text(form, "next"));
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const keys = [`email:${email}`, `ip:${ip}`];
  const fields = { email };

  if (tooManyAttempts(keys)) return { error: "Too many attempts. Please wait 15 minutes and try again.", fields };
  let user: Pick<UserRow, "id" | "password_hash"> | undefined;
  try {
    user = await one<Pick<UserRow, "id" | "password_hash">>("SELECT id, password_hash FROM users WHERE email = ?", email);
  } catch (e) {
    if (e instanceof NoDatabase) return { error: ACCOUNTS_OFF, fields };
    throw e;
  }
  // Check a password either way, so a wrong email takes as long as a wrong password
  const ok = user ? await verifyPassword(password, user.password_hash) : (await hashPassword(password), false);
  if (!user || !ok) {
    noteFailure(keys);
    return { error: "That email and password don't match an account.", fields };
  }

  await startSession(user.id);
  redirect(next);
}

export async function logout() {
  await endSession();
  redirect("/");
}

/** What was sent, returned so the form knows it went. */
export type Sent = { name: string; email: string; phone: string; craft: string; location: string; message: string; files: Attached[]; at: number };
export type MessageState = { error?: string; sent?: Sent };

export async function sendMessage(_: MessageState, form: FormData): Promise<MessageState> {
  const me = await currentMember();
  if (!me) return { error: "Please log in again to send your message." };
  const craft = text(form, "craft");
  const location = text(form, "location");
  const message = text(form, "message");
  if (!isCraft(craft)) return { error: "Please choose your craft from the list." };
  if (location.length < 2 || location.length > 120) return { error: "Please enter your location: your city or town, and state." };
  if (message.length < 10) return { error: "Please write a little more (at least 10 characters)." };
  if (message.length > 4000) return { error: "Please keep your message under 4,000 characters." };

  // The files attached, already uploaded by the browser: only this member's own uploads count
  let files: unknown;
  try {
    files = JSON.parse(text(form, "files") || "[]");
  } catch {
    files = null;
  }
  if (!Array.isArray(files) || files.length > UPLOAD.maxFiles || !files.every((f) => isMemberUpload(me.id, f))) {
    return { error: "Something went wrong with the attached files. Please choose them again." };
  }
  const attached = files as Attached[];
  // Work is required, wherever the site can keep files (it can't online until Vercel Blob is added)
  if (attached.length === 0 && uploadMode()) return { error: "Please attach your work: a script, photos, a showreel or music." };

  const saved = await one<{ id: number }>("INSERT INTO messages (user_id, craft, location, message) VALUES (?, ?, ?, ?) RETURNING id", me.id, craft, location, message);
  for (const f of attached) {
    await run("INSERT INTO files (user_id, message_id, name, url, size, type) VALUES (?, ?, ?, ?, ?, ?)", me.id, Number(saved!.id), f.name, f.url, f.size, f.type || null);
  }
  revalidatePath("/account");
  const sent = { name: me.name, email: me.email, phone: me.phone ?? "-", craft, location, message, files: attached, at: Date.now() };
  // Then, once the member has their answer: reviewed by Claude, recorded in the team's Google
  // Sheet, and emailed to the team if it scores well enough (src/lib/server/sheet.ts)
  if (sheetReady()) {
    const h = await headers();
    const origin = h.get("origin") ?? `https://${h.get("host") ?? "dilrajudreams.com"}`;
    const id = Number(saved!.id);
    after(() => reviewAndRecord({ ...sent, id }, origin));
  } else {
    console.warn("Message saved, but not sent to the Google Sheet: SHEET_WEBHOOK_URL and SHEET_WEBHOOK_SECRET need to be set (.env.local, or Vercel's Environment Variables).");
  }
  return { sent };
}
