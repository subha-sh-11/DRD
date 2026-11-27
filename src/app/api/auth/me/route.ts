import { currentMember } from "@/lib/server/auth";
import { uploadMode } from "@/lib/server/uploads";

/** Who is logged in, for the header and footer (which render on every page), and whether files can be attached. */
export const dynamic = "force-dynamic";

export async function GET() {
  const m = await currentMember();
  return Response.json(
    { member: m ? { id: m.id, name: m.name, email: m.email, phone: m.phone, craft: m.craft } : null, uploads: uploadMode() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
