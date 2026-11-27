import { readFile } from "node:fs/promises";
import path from "node:path";
import { currentMember } from "@/lib/server/auth";
import { LOCAL_DIR, uploadMode } from "@/lib/server/uploads";

/* Development uploads (see /api/upload/local), shown only to the member who uploaded them. */

const TYPES: Record<string, string> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".txt": "text/plain; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
};

export async function GET(_: Request, { params }: { params: Promise<{ member: string; file: string }> }) {
  const { member, file } = await params;
  const me = await currentMember();
  if (uploadMode() !== "local" || !me || String(me.id) !== member || file.includes("/") || file.includes("\\") || file.startsWith(".")) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const data = await readFile(path.join(LOCAL_DIR, member, file));
    return new Response(new Uint8Array(data), {
      headers: { "Content-Type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream", "Cache-Control": "private, no-store" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
