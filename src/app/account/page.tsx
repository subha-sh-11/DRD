import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { logout } from "@/app/account/actions";
import { MessageForm } from "@/components/account/MessageForm";
import { currentMember } from "@/lib/server/auth";
import { db, type MessageRow } from "@/lib/server/db";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

/** A member's page: their details, writing to the team, and the messages they have sent. */
export default async function AccountPage({ searchParams }: { searchParams: Promise<{ welcome?: string; send?: string }> }) {
  const me = await currentMember();
  if (!me) redirect("/login?next=/account");
  const { welcome, send } = await searchParams;
  const messages = db().prepare("SELECT id, craft, message, created_at FROM messages WHERE user_id = ? ORDER BY id DESC LIMIT 50").all(me.id) as MessageRow[];
  const first = me.name.split(/\s+/)[0];

  const details = [
    { term: "Name", value: me.name },
    { term: "Email", value: me.email },
    { term: "Phone", value: me.phone ?? "Not given" },
    { term: "Craft", value: me.craft ?? "Not chosen" },
  ];

  return (
    <section className="bg-page pt-[calc(72px+9svh)] pb-[12svh]" aria-labelledby="account-title">
      <div className="container-page">
        <div className="grid gap-12 border-t border-ink pt-8 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <div>
            <p className="tag text-muted">Your account</p>
            <h1 id="account-title" className="display mt-4 text-[clamp(3rem,7vw,7.4rem)]">
              Hello, {first}.
            </h1>
            <p className="mt-6 max-w-md text-[1.1rem] leading-relaxed">
              {welcome ? "Welcome to Dil Raju Dreams. Your account is ready: write to the team whenever you like." : "Write to the Dil Raju Dreams team whenever you like. Every message is read."}
            </p>
            <dl className="mt-10 max-w-md">
              {details.map((d) => (
                <div key={d.term} className="flex justify-between gap-6 border-b border-line py-3.5">
                  <dt className="tag text-muted">{d.term}</dt>
                  <dd className="text-right text-ink">{d.value}</dd>
                </div>
              ))}
            </dl>
            <form action={logout} className="mt-8">
              <button type="submit" className="tag text-ink underline underline-offset-4 transition-colors duration-300 hover:text-brand">
                Log out
              </button>
            </form>
          </div>

          <div id="write" className="scroll-mt-28 lg:pt-4">
            <h2 className="h3">Write to the team</h2>
            <p className="mt-3 max-w-lg text-[0.98rem] leading-relaxed text-body">It goes to the Dil Raju Dreams team, with your name and email so they can reply.</p>
            <div className="mt-8">
              {/* ?send=1: back from logging in to send a message typed before; it goes by itself */}
              <MessageForm sendDraft={send === "1"} />
            </div>

            <h2 className="h3 mt-16">Your messages</h2>
            {messages.length === 0 ? (
              <p className="mt-3 text-[0.98rem] text-muted">Nothing sent yet.</p>
            ) : (
              <ol className="mt-5">
                {messages.map((m) => (
                  <li key={m.id} className="border-t border-line py-5">
                    <p className="tag text-muted">
                      {formatDate(m.created_at.slice(0, 10))} · {m.craft ?? "General"}
                    </p>
                    <p className="mt-2 leading-relaxed whitespace-pre-line text-ink">{m.message}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
