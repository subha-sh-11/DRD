import { currentMember } from "@/lib/server/auth";

/** Who is logged in, for the header and footer (which render on every page). */
export const dynamic = "force-dynamic";

export async function GET() {
  const m = await currentMember();
  return Response.json({ member: m ? { name: m.name, email: m.email, phone: m.phone, craft: m.craft } : null }, { headers: { "Cache-Control": "no-store" } });
}
