import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { currentMember } from "@/lib/server/auth";
import { LOCAL_DIR, uploadMode } from "@/lib/server/uploads";
import { safeName, UPLOAD } from "@/lib/uploads";

/*
 * Development uploads (npm run dev, no Blob store): one file per request, kept in
 * data/uploads/<member id>/ on this computer and served back to its owner by /api/files.
 */

export async function POST(request: Request) {
  if (uploadMode() !== "local") return Response.json({ error: "Uploads aren't switched on yet." }, { status: 503 });
  const me = await currentMember();
  if (!me) return Response.json({ error: "Please log in to attach files." }, { status: 401 });

  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file." }, { status: 400 });
  if (!UPLOAD.types.includes(file.type)) return Response.json({ error: `${file.name}: this kind of file can't be attached.` }, { status: 400 });
  if (file.size > UPLOAD.maxBytes) return Response.json({ error: `${file.name} is over 100 MB.` }, { status: 400 });

  const stored = `${randomBytes(6).toString("hex")}-${safeName(file.name)}`;
  const dir = path.join(LOCAL_DIR, String(me.id));
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, stored), Buffer.from(await file.arrayBuffer()));
  return Response.json({ url: `/api/files/${me.id}/${stored}` });
}
