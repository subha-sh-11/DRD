"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { sendMessage } from "@/app/account/actions";
import { useSession } from "@/components/account/SessionProvider";
import { Arrow, buttonClass } from "@/components/ui/Buttons";
import { allCrafts, site } from "@/data/site";
import { fileSize, safeName, UPLOAD, type Attached } from "@/lib/uploads";
import { cn } from "@/lib/utils";

/*
 * Write to the team: their craft, where they are, a message and their work (scripts, photos,
 * showreels), all required (the work only where the site can keep files).
 *  - A member: Send first uploads the files (straight to storage; see /api/upload), then saves the
 *    message with them on the site (a server action, which checks the login and that the files
 *    are theirs). From there it goes to the team's Google Sheet, is reviewed, and the best reaches
 *    their inbox (src/lib/server/sheet.ts). It all shows on the member's profile page.
 *  - Anyone else: Send keeps the message in this browser tab and asks them to log in or register;
 *    both bring them to their profile page with ?send=1, where the form (sendDraft) puts the
 *    message back for them to attach their work and send (or sends it by itself, if no work is needed).
 */

const DRAFT = "drd-draft";
/** The location last typed in this browser, to start the next message with */
const PLACE = "drd-location";
const NEED_WORK = "Please attach your work: a script, photos, a showreel or music.";
const AFTER_LOGIN = "/account?send=1#write";

const TONES = {
  light: {
    field: "border-ink/25 text-ink placeholder:text-muted/70 focus:border-brand",
    label: "text-muted",
    note: "text-body",
    error: "text-brand-dark",
    send: "bg-brand text-white hover:bg-brand-dark",
    rule: "border-brand",
    attach: "text-ink ring-ink/30 hover:ring-ink",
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
    attach: "text-ink ring-ink/50 hover:bg-ink hover:text-white",
    first: "ink" as const,
    second: "secondary" as const,
  },
};

type Picked = { file: File; progress: number };

export function MessageForm({ tone = "light", sendDraft = false }: { tone?: keyof typeof TONES; sendDraft?: boolean }) {
  const t = TONES[tone];
  const { member, uploads, ready } = useSession();
  const [state, action, pending] = useActionState(sendMessage, {});
  const [done, setDone] = useState(false);
  const [askLogin, setAskLogin] = useState(false);
  // Held by us (not the form), so the text stays if sending fails, and a draft can be put back
  const [text, setText] = useState("");
  const [craft, setCraft] = useState("");
  const [location, setLocation] = useState("");
  const [resumed, setResumed] = useState(false);
  const [autoSend, setAutoSend] = useState(false);
  // Files chosen; once uploaded (just before sending), what the message carries
  const [picked, setPicked] = useState<Picked[]>([]);
  const [attached, setAttached] = useState<Attached[] | null>(null);
  const [uploading, setUploading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const chooser = useRef<HTMLInputElement>(null);
  const draftTaken = useRef(false);

  // Work must be attached wherever the site can keep files
  const needWork = Boolean(uploads);

  // A member's own craft, and the location last typed here, to start with
  useEffect(() => {
    if (member?.craft) setCraft((c) => c || member.craft || "");
  }, [member?.craft]);
  useEffect(() => {
    try {
      const last = localStorage.getItem(PLACE);
      if (last) setLocation((l) => l || last);
    } catch {}
  }, []);

  // Back from logging in: put the message typed before back in; then they attach their work and send
  // it (or it goes by itself, if no work is needed)
  useEffect(() => {
    if (!sendDraft || !member || !ready || draftTaken.current) return;
    draftTaken.current = true;
    let draft: { craft?: string; location?: string; message?: string } | null = null;
    try {
      draft = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
      sessionStorage.removeItem(DRAFT);
    } catch {}
    if (!draft?.message) return;
    setText(draft.message);
    if (draft.craft) setCraft(draft.craft);
    if (draft.location) setLocation(draft.location);
    if (needWork) setResumed(true);
    else setAutoSend(true);
  }, [sendDraft, member, ready, needWork]);

  useEffect(() => {
    if (!autoSend) return;
    setAutoSend(false);
    form.current?.requestSubmit();
  }, [autoSend]);

  // Once the site has saved a message (and its files), start afresh
  useEffect(() => {
    if (!state.sent) return;
    setPicked([]);
    setAttached(null);
    setText("");
    setResumed(false);
    setDone(true);
  }, [state.sent]);

  function choose(e: ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(e.target.files ?? []);
    e.target.value = "";
    setFileError(null);
    const next = [...picked];
    for (const file of chosen) {
      if (next.some((p) => p.file.name === file.name && p.file.size === file.size)) continue;
      if (!UPLOAD.types.includes(file.type)) {
        setFileError(`${file.name}: this kind of file can't be attached (${UPLOAD.allowed}).`);
        continue;
      }
      if (file.size > UPLOAD.maxBytes) {
        setFileError(`${file.name} is over 100 MB.`);
        continue;
      }
      if (next.length >= UPLOAD.maxFiles) {
        setFileError(`Up to ${UPLOAD.maxFiles} files at a time.`);
        break;
      }
      next.push({ file, progress: 0 });
    }
    setPicked(next);
    setAttached(null);
  }

  function remove(i: number) {
    setPicked((p) => p.filter((_, j) => j !== i));
    setAttached(null);
    setFileError(null);
  }

  /** Sends one chosen file to storage, and says where it went. */
  async function uploadOne({ file }: Picked, i: number): Promise<Attached> {
    const progress = (pct: number) => setPicked((p) => p.map((x, j) => (j === i ? { ...x, progress: pct } : x)));
    if (uploads === "blob") {
      const { upload } = await import("@vercel/blob/client");
      const blob = await upload(`uploads/${member!.id}/${safeName(file.name)}`, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        contentType: file.type,
        multipart: file.size > 10 * 1024 * 1024,
        onUploadProgress: (e) => progress(e.percentage),
      });
      return { name: file.name, url: blob.url, size: file.size, type: file.type };
    }
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/upload/local", { method: "POST", body });
    const json = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !json.url) throw new Error(json.error ?? `${file.name} couldn't be uploaded.`);
    progress(100);
    return { name: file.name, url: json.url, size: file.size, type: file.type };
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    setDone(false);
    if (!member) {
      e.preventDefault(); // not logged in: keep the message, and ask them to log in first
      try {
        sessionStorage.setItem(DRAFT, JSON.stringify({ craft, location, message: text }));
      } catch {}
      setAskLogin(true);
      return;
    }
    try {
      localStorage.setItem(PLACE, location.trim());
    } catch {}
    if (needWork && picked.length === 0 && !attached) {
      e.preventDefault();
      setFileError(NEED_WORK);
      return;
    }
    if (picked.length === 0 || attached) return; // the action sends it (with any files already uploaded)
    // Files to upload first; then send
    e.preventDefault();
    setFileError(null);
    setUploading(true);
    try {
      const done: Attached[] = [];
      for (let i = 0; i < picked.length; i++) done.push(await uploadOne(picked[i], i));
      setAttached(done);
      setAutoSend(true);
    } catch (err) {
      setFileError(err instanceof Error && err.message ? err.message : "A file couldn't be uploaded. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  const busy = pending || uploading;
  const field = cn("mt-2 block w-full border-0 border-b bg-transparent px-0 py-2.5 text-[1.05rem] focus:ring-0 focus:outline-none", t.field);
  const next = encodeURIComponent(AFTER_LOGIN);
  const overall = picked.length ? Math.round(picked.reduce((s, p) => s + p.progress, 0) / picked.length) : 0;

  return (
    <form ref={form} action={action} onSubmit={onSubmit} className="grid gap-x-8 gap-y-7">
      <input type="hidden" name="files" value={JSON.stringify(attached ?? [])} />
      <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
        <label className="block">
          <span className={cn("tag", t.label)}>Your craft</span>
          <select name="craft" required value={craft} onChange={(e) => setCraft(e.target.value)} className={cn(field, "cursor-pointer")}>
            <option value="" disabled>
              Choose your craft
            </option>
            {allCrafts.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={cn("tag", t.label)}>Your location</span>
          <input
            name="location"
            required
            minLength={2}
            maxLength={120}
            autoComplete="address-level2"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={field}
            placeholder="City or town, and state"
          />
        </label>
      </div>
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
            setDone(false);
          }}
          className={cn(field, "resize-y")}
          placeholder="Tell the team what you would like to know, or about the film you want to make."
        />
      </label>

      {/* Files: members can attach their work; anyone else is told they can once logged in */}
      {ready && uploads && (
        <div>
          <span className={cn("tag", t.label)}>Your work</span>
          {member ? (
            <>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                <button
                  type="button"
                  onClick={() => chooser.current?.click()}
                  disabled={busy || picked.length >= UPLOAD.maxFiles}
                  className={cn("tag inline-flex h-11 items-center gap-2 px-4 ring-1 transition-colors duration-300 ring-inset disabled:opacity-50", t.attach)}
                >
                  <span aria-hidden="true" className="text-[1.1rem] leading-none">
                    +
                  </span>
                  Attach files
                </button>
                <span className={cn("text-[0.9rem]", t.label)}>{UPLOAD.allowed}</span>
              </div>
              <input ref={chooser} type="file" multiple accept={UPLOAD.accept} onChange={choose} className="hidden" />
              {picked.length > 0 && (
                <ul className="mt-4 grid gap-2">
                  {picked.map((p, i) => (
                    <li key={`${p.file.name}-${p.file.size}`} className={cn("flex items-center gap-4 border-b pb-2 text-[0.95rem]", t.field)}>
                      <span className="min-w-0 flex-1 truncate">{p.file.name}</span>
                      <span className={cn("shrink-0 tabular-nums", t.label)}>{uploading || attached ? `${Math.round(p.progress)}%` : fileSize(p.file.size)}</span>
                      {!uploading && !attached && (
                        <button type="button" onClick={() => remove(i)} aria-label={`Remove ${p.file.name}`} className="shrink-0 px-1 text-[1.2rem] leading-none opacity-60 hover:opacity-100">
                          ×
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {fileError && <p className={cn("mt-3 text-[0.95rem]", t.error)}>{fileError}</p>}
            </>
          ) : (
            <p className={cn("mt-2 text-[0.95rem]", t.note)}>You&apos;ll attach your script, photos or videos once you&apos;ve logged in.</p>
          )}
        </div>
      )}

      {askLogin ? (
        <div role="status" className={cn("grid gap-4 border-l-2 pl-5", t.rule, t.note)}>
          <p className="text-[1rem] leading-relaxed">
            Your message is ready. Log in or register to attach your work and send it: what you typed will be waiting for you.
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
            {uploading ? `Uploading ${overall}%` : busy ? "Sending" : "Send message"}
            <Arrow className="h-4 w-4" />
          </button>
          <p aria-live="polite" className={cn("text-[0.95rem]", state.error ? t.error : t.note)}>
            {state.error}
            {!state.error && done && "Thank you. Your message has reached the Dil Raju Dreams team, and it's kept on your profile."}
            {!state.error && !done && resumed && "Your message is back. Attach your work above, then press Send."}
            {!state.error && !done && ready && !member && <span className="opacity-80">You&apos;ll be asked to log in or register before it sends.</span>}
          </p>
        </div>
      )}
    </form>
  );
}
