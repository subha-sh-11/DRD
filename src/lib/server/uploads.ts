import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD, type Attached, type UploadMode } from "@/lib/uploads";

/*
 * Where members' files are kept:
 *  - online, in Vercel Blob (BLOB_READ_WRITE_TOKEN, which Vercel sets once a Blob store is added
 *    to the project under Storage). Files go straight from the browser to Blob (so they can be
 *    large), under uploads/<member id>/, with a random suffix in each name;
 *  - in development (npm run dev, no Blob store), in data/uploads/<member id>/ on this computer,
 *    served only to their owner by /api/files.
 */

export function uploadMode(): UploadMode {
  if (process.env.BLOB_READ_WRITE_TOKEN) return "blob";
  return process.env.VERCEL ? null : "local";
}

export const LOCAL_DIR = path.join(process.cwd(), "data", "uploads");

/** Is this an upload that belongs to this member (and so may be attached to their message)? */
export function isMemberUpload(memberId: number, f: unknown): f is Attached {
  if (!f || typeof f !== "object") return false;
  const { name, url, size, type } = f as Record<string, unknown>;
  if (typeof name !== "string" || !name || name.length > 200) return false;
  if (typeof size !== "number" || size <= 0 || size > UPLOAD.maxBytes) return false;
  if (typeof type !== "string" || typeof url !== "string") return false;
  if (url.startsWith(`/api/files/${memberId}/`)) return uploadMode() === "local";
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com") && u.pathname.startsWith(`/uploads/${memberId}/`);
  } catch {
    return false;
  }
}

/** The bytes of a member's upload: from this computer's data folder in development, or from Blob online. */
export async function readUpload(f: Attached): Promise<Buffer> {
  const local = f.url.match(/^\/api\/files\/(\d+)\/([^/\\]+)$/);
  if (local) {
    const name = decodeURIComponent(local[2]);
    if (name.startsWith(".") || name.includes("/") || name.includes("\\")) throw new Error("bad file name");
    return readFile(path.join(LOCAL_DIR, local[1], name));
  }
  const u = new URL(f.url);
  if (u.protocol !== "https:" || !u.hostname.endsWith(".public.blob.vercel-storage.com")) throw new Error("not a file kept by the site");
  const res = await fetch(u, { signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

/** A member's file, read so it can be reviewed and copied to the team's sheet; `data` is null if it wasn't. */
export type Loaded = { file: Attached; data: Buffer | null; problem?: string };

/** The largest file copied (bigger ones, like long videos, stay as a link), and the most in all. */
const COPY_ONE = 20 * 1024 * 1024;
const COPY_ALL = 25 * 1024 * 1024;

export async function loadUploads(files: Attached[]): Promise<Loaded[]> {
  const out: Loaded[] = [];
  let total = 0;
  for (const file of files) {
    if (file.size > COPY_ONE || total + file.size > COPY_ALL) {
      out.push({ file, data: null, problem: "too large to copy" });
      continue;
    }
    try {
      const data = await readUpload(file);
      total += data.length;
      out.push({ file, data });
    } catch (e) {
      out.push({ file, data: null, problem: `couldn't be read (${e instanceof Error ? e.message : "error"})` });
    }
  }
  return out;
}
