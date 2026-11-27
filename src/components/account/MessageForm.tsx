"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { sendMessage } from "@/app/account/actions";
import { useSession } from "@/components/account/SessionProvider";
import { Arrow, buttonClass } from "@/components/ui/Buttons";
import { allCrafts, site } from "@/data/site";
import { deliver, type Delivery } from "@/lib/deliver";
import { cn } from "@/lib/utils";

/*
 * Write to the team: a craft and a message. Anyone can type one.
 *  - A member: Send saves it on the site (a server action, which checks the login) and then
 *    emails it to the team's inbox.
 *  - Anyone else: Send keeps the message in this browser tab and asks them to log in or register;
 *    both bring them to their account page with ?send=1, where the form (sendDraft) picks the
 *    message up and sends it by itself.
 */

const DRAFT = "drd-draft";
const AFTER_LOGIN = "/account?send=1#write";

const TONES = {
  light: {
    field: "border-ink/25 text-ink placeholder:text-muted/70 focus:border-brand",
    label: "text-muted",
    note: "text-body",
    error: "text-brand-dark",
    send: "bg-brand text-white hover:bg-brand-dark",
    rule: "border-brand",
    first: "primary" as const,
    second: "secondary" as const,
  },
  /** On the poster's orange: black type, rules and button, like the poster's own black-and-white crew. */
  orange: {
    field: "border-ink/40 text-ink placeholder:text-ink/55 focus:border-ink [&>option]:text-ink",
    label: "text-ink/70",
    note: "text-ink/85",
    error: "font-medium text-ink",
    send: "bg-ink text-white hover:bg-white hover:text-ink",
    rule: "border-ink",
    first: "ink" as const,
    second: "secondary" as const,
  },
};

export function MessageForm({ tone = "light", sendDraft = false }: { tone?: keyof typeof TONES; sendDraft?: boolean }) {
  const t = TONES[tone];
  const { member, ready } = useSession();
  const [state, action, pending] = useActionState(sendMessage, {});
  const [delivery, setDelivery] = useState<Delivery | "sending" | null>(null);
  const [askLogin, setAskLogin] = useState(false);
  // Held by us (not the form), so the text stays if the email fails, and a draft can be put back
  const [text, setText] = useState("");
  const [craft, setCraft] = useState("");
  const [autoSend, setAutoSend] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const draftTaken = useRef(false);

  // A member's own craft, to start with
  useEffect(() => {
    if (member?.craft) setCraft((c) => c || member.craft || "");
  }, [member?.craft]);

  // Back from logging in: put the message typed before back in, and send it
  useEffect(() => {
    if (!sendDraft || !member || draftTaken.current) return;
    draftTaken.current = true;
    let draft: { craft?: string; message?: string } | null = null;
    try {
      draft = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
      sessionStorage.removeItem(DRAFT);
    } catch {}
    if (!draft?.message) return;
    setText(draft.message);
    if (draft.craft) setCraft(draft.craft);
    setAutoSend(true);
  }, [sendDraft, member]);

  useEffect(() => {
    if (!autoSend) return;
    setAutoSend(false);
    form.current?.requestSubmit();
  }, [autoSend]);

  // Once the site has saved a message, email it to the team
  useEffect(() => {
    if (!state.sent) return;
    let live = true;
    const { at: _at, ...fields } = state.sent;
    setDelivery("sending");
    deliver(fields).then((d) => {
      if (!live) return;
      setDelivery(d);
      if (d === "sent") setText("");
    });
    return () => {
      live = false;
    };
  }, [state.sent]);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    setDelivery(null);
    if (member) return; // the action sends it
    e.preventDefault(); // not logged in: keep the message, and ask them to log in first
    try {
      sessionStorage.setItem(DRAFT, JSON.stringify({ craft, message: text }));
    } catch {}
    setAskLogin(true);
  }

  const busy = pending || delivery === "sending";
  const field = cn("mt-2 block w-full border-0 border-b bg-transparent px-0 py-2.5 text-[1.05rem] focus:ring-0 focus:outline-none", t.field);
  const next = encodeURIComponent(AFTER_LOGIN);

  return (
    <form ref={form} action={action} onSubmit={onSubmit} className="grid gap-x-8 gap-y-7">
      <label className="block">
        <span className={cn("tag", t.label)}>About your craft</span>
        <select name="craft" value={craft} onChange={(e) => setCraft(e.target.value)} className={cn(field, "cursor-pointer")}>
          <option value="">General</option>
          {allCrafts.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={cn("tag", t.label)}>Message</span>
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={4000}
          rows={4}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setAskLogin(false);
          }}
          className={cn(field, "resize-y")}
          placeholder="Tell the team what you would like to know, or about the film you want to make."
        />
      </label>

      {askLogin ? (
        <div role="status" className={cn("grid gap-4 border-l-2 pl-5", t.rule, t.note)}>
          <p className="text-[1rem] leading-relaxed">
            Your message is ready. Log in or register to send it: it goes to the team as soon as you&apos;re in, without typing it again.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href={`${site.account.login}?next=${next}`} className={buttonClass(t.first)}>
              Log in and send
            </Link>
            <Link href={`${site.account.register}?next=${next}`} className={buttonClass(t.second)}>
              Register and send
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <button
            type="submit"
            disabled={busy}
            className={cn("tag inline-flex h-14 items-center gap-4 px-7 text-[0.9rem] transition-colors duration-300 disabled:opacity-60", t.send)}
          >
            {busy ? "Sending" : "Send message"}
            <Arrow className="h-4 w-4" />
          </button>
          <p aria-live="polite" className={cn("text-[0.95rem]", state.error || delivery === "error" ? t.error : t.note)}>
            {state.error}
            {!state.error && delivery === "sent" && "Thank you. Your message has reached the Dil Raju Dreams team."}
            {!state.error && delivery === "setup" && (
              <>Saved. One step left on the team&apos;s side: an &ldquo;Activate Form&rdquo; email has gone to {site.email}, and once it is clicked, messages are emailed straight away.</>
            )}
            {!state.error && delivery === "error" && <>Saved on the site, but the email didn&apos;t go through. Please try again in a moment.</>}
            {!state.error && !delivery && ready && !member && <span className="opacity-80">You&apos;ll be asked to log in or register before it sends.</span>}
          </p>
        </div>
      )}
    </form>
  );
}
