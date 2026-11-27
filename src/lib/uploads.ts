/*
 * What members can attach to a message: their scripts, photos, showreels and music. Checked in the
 * browser (the file picker and before uploading) and again on the server.
 */

export const UPLOAD = {
  maxFiles: 5,
  maxBytes: 100 * 1024 * 1024,
  types: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "image/jpeg",
    "image/png",
    "image/webp",
    "video/mp4",
    "video/quicktime",
    "video/webm",
    "audio/mpeg",
    "audio/wav",
    "audio/x-wav",
    "audio/mp4",
  ],
  /** For the file picker */
  accept: ".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.webp,.mp4,.mov,.webm,.mp3,.wav,.m4a",
  /** As said to the member */
  allowed: "PDF, Word, photos, video or audio · up to 5 files, 100 MB each",
};

/** Where uploads go: Vercel Blob online, this computer's data folder in development, or nowhere yet. */
export type UploadMode = "blob" | "local" | null;

/** A file attached to a message, once uploaded. */
export type Attached = { name: string; url: string; size: number; type: string };

export function fileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
}

/** A file name that is safe as part of a storage path. */
export const safeName = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[^\w.\- ]+/g, "")
    .replace(/\s+/g, "-")
    .slice(-100) || "file";
