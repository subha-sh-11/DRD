import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/account/AuthForms";
import { AuthShell } from "@/components/account/AuthShell";
import { CrewPicker } from "@/components/account/CrewPicker";
import { allCrafts } from "@/data/site";
import { currentMember } from "@/lib/server/auth";

export const metadata: Metadata = {
  title: "Register",
  description: "Register with Dil Raju Dreams under your craft, and write to the team.",
};

/** ?craft= from a craft picked on the home page's film set, if it is one of ours; ?next= where to go after. */
export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ craft?: string; next?: string }> }) {
  const { craft, next } = await searchParams;
  const after = next && next.startsWith("/") && !next.startsWith("//") ? next : undefined;
  if (await currentMember()) redirect(after ?? "/account");
  const picked = craft && (allCrafts as readonly string[]).includes(craft) ? craft : undefined;
  return (
    <AuthShell
      kicker="Registrations open · Telugu cinema"
      title="Register."
      text={
        <>
          <p>Your name, email and craft, and a password. Then you can write to the Dil Raju Dreams team about your work and the film you want to make.</p>
          <p className="mt-4 text-[0.97rem] text-muted">Your work stays yours: registering or writing to the team does not transfer ownership.</p>
        </>
      }
      aside={<CrewPicker />}
    >
      <RegisterForm craft={picked} next={after} />
    </AuthShell>
  );
}
