import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { logout } from "@/app/account/actions";
import { MessageForm } from "@/components/account/MessageForm";
import { currentMember } from "@/lib/server/auth";
import { all, type FileRow, type MessageRow } from "@/lib/server/db";
import { fileSize } from "@/lib/uploads";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Your profile", robots: { index: false } };

const day = (createdAt: string) => formatDate(createdAt.slice(0, 10));

/** A file a member has sent, opening in a new tab. */
function FileLink({ f }: { f: FileRow }) {
  return (
    <a href={f.url} target="_blank" rel="noopener noreferrer" className="group flex items-baseline gap-3 py-1.5">
      <span aria-hidden="true" className="tag text-[0.68rem] text-muted">
        {(f.name.split(".").pop() ?? "file").slice(0, 4)}
      </span>
      <span className="min-w-0 flex-1 truncate text-ink underline-offset-4 group-hover:text-brand group-hover:underline">{f.name}</span>
      <span className="shrink-0 text-[0.9rem] text-muted tabular-nums">{fileSize(f.size)}</span>
    </a>
  );
}

/** A member's profile: their details, writing to the team (with files), and everything they have sent. */
export default async function AccountPage({ searchParams }: { searchParams: Promise<{ welcome?: string; send?: string }> }) {
  const me = await currentMember();
  if (!me) redirect("/login?next=/account");
  const { welcome, send } = await searchParams;
  const [messages, files] = await Promise.all([
    all<MessageRow>("SELECT id, craft, location, message, created_at FROM messages WHERE user_id = ? ORDER BY id DESC LIMIT 50", me.id),
    all<FileRow>("SELECT id, message_id, name, url, size, type, created_at FROM files WHERE user_id = ? ORDER BY id DESC LIMIT 200", me.id),
  ]);
  const filesOf = (messageId: number) => files.filter((f) => Number(f.message_id) === Number(messageId));
  const first = me.name.split(/\s+/)[0];

  const details = [
    { term: "Name", value: me.name },
    { term: "Email", value: me.email },
    { term: "Phone", value: me.phone ?? "Not given" },
    { term: "Craft", value: me.craft ?? "Not chosen" },
    { term: "Sent", value: `${messages.length} ${messages.length === 1 ? "message" : "messages"} · ${files.length} ${files.length === 1 ? "file" : "files"}` },
  ];

  return (
    <section className="bg-page pt-[calc(72px+9svh)] pb-[12svh]" aria-labelledby="account-title">
      <div className="container-page">
        {/* grid-cols-1 (minmax(0, 1fr)) keeps the column to the screen's width on a phone, however long an email or link is */}
        <div className="grid grid-cols-1 gap-12 border-t border-ink pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-20">
          <div>
            <p className="tag text-muted">Your profile</p>
            <h1 id="account-title" className="display mt-4 text-[clamp(3rem,7vw,7.4rem)]">
              Hello, {first}.
            </h1>
            <p className="mt-6 max-w-md text-[1.1rem] leading-relaxed">
              {welcome
                ? "Welcome to Dil Raju Dreams. Your profile is ready: write to the team and send them your work whenever you like."
                : "Write to the Dil Raju Dreams team and send them your work whenever you like. Everything you send is kept here."}
            </p>
            <dl className="mt-10 max-w-md">
              {details.map((d) => (
                <div key={d.term} className="flex justify-between gap-6 border-b border-line py-3.5">
                  <dt className="tag shrink-0 text-muted">{d.term}</dt>
                  <dd className="min-w-0 text-right text-ink [overflow-wrap:anywhere]">{d.value}</dd>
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
            <p className="mt-3 max-w-lg text-[0.98rem] leading-relaxed text-body">
              It goes to the Dil Raju Dreams team with your name and email, so they can reply. Tell them your craft and where you are, and attach your work: a script, photos, a showreel or music.
            </p>
            <div className="mt-8">
              {/* ?send=1: back from logging in to send a message typed before; it goes by itself */}
              <MessageForm sendDraft={send === "1"} />
            </div>

            <h2 className="h3 mt-16">Your messages</h2>
            {messages.length === 0 ? (
              <p className="mt-3 text-[0.98rem] text-muted">Nothing sent yet.</p>
            ) : (
              <ol className="mt-5">
                {messages.map((m) => {
                  const attached = filesOf(m.id);
                  return (
                    <li key={m.id} className="border-t border-line py-5">
                      <p className="tag text-muted">
                        {day(m.created_at)} · {m.craft ?? "General"}
                        {m.location && ` · ${m.location}`}
                        {attached.length > 0 && ` · ${attached.length} ${attached.length === 1 ? "file" : "files"}`}
                      </p>
                      <p className="mt-2 leading-relaxed whitespace-pre-line text-ink [overflow-wrap:anywhere]">{m.message}</p>
                      {attached.length > 0 && (
                        <div className="mt-3 border-l-2 border-line pl-4">
                          {attached.map((f) => (
                            <FileLink key={f.id} f={f} />
                          ))}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}

            {files.length > 0 && (
              <>
                <h2 className="h3 mt-16">Your files</h2>
                <ul className="mt-5 border-t border-line">
                  {files.map((f) => (
                    <li key={f.id} className="flex items-baseline gap-4 border-b border-line py-2">
                      <div className="min-w-0 flex-1">
                        <FileLink f={f} />
                      </div>
                      <span className="tag shrink-0 text-[0.7rem] text-muted">{day(f.created_at)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
