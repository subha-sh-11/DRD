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
