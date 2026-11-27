import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { currentMember } from "@/lib/server/auth";
import { uploadMode } from "@/lib/server/uploads";
import { UPLOAD } from "@/lib/uploads";

/*
 * Online uploads (Vercel Blob): the browser asks here for permission to upload one file, then sends
 * it straight to Blob. Only a logged-in member gets permission, only for their own folder
 * (uploads/<their id>/), and only for the kinds and sizes in UPLOAD. Blob also calls back here
 * when an upload finishes (signed, so it is checked by handleUpload, not by login).
 */

export async function POST(request: Request) {
  if (uploadMode() !== "blob") return Response.json({ error: "Uploads aren't switched on yet." }, { status: 503 });
  const body = (await request.json()) as HandleUploadBody;

  if (body.type === "blob.generate-client-token") {
    const me = await currentMember();
    if (!me) return Response.json({ error: "Please log in to attach files." }, { status: 401 });
    if (!body.payload.pathname.startsWith(`uploads/${me.id}/`)) return Response.json({ error: "Not allowed." }, { status: 403 });
  }

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: UPLOAD.types,
        maximumSizeInBytes: UPLOAD.maxBytes,
        addRandomSuffix: true,
      }),
      // Nothing to do here: the message the file goes with records it (sendMessage)
      onUploadCompleted: async () => {},
    });
    return Response.json(result);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
