import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/account/AuthForms";
import { AuthShell } from "@/components/account/AuthShell";
import { currentMember } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

const safe = (n?: string) => (n && n.startsWith("/") && !n.startsWith("//") ? n : "/account");

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await currentMember()) redirect(safe(next));
  return (
    <AuthShell kicker="Members" title="Log in." text="Use the email and password you registered with, then write to the Dil Raju Dreams team.">
      <LoginForm next={safe(next)} />
    </AuthShell>
  );
}
