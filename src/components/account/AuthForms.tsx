"use client";

import Link from "next/link";
import { useActionState, useState, type InputHTMLAttributes } from "react";
import { login, register, type FormState } from "@/app/account/actions";
import { CRAFT_SELECT, fieldCls, labelCls, submitCls } from "@/components/account/fields";
import { Arrow } from "@/components/ui/Buttons";
import { allCrafts, site } from "@/data/site";
import { cn } from "@/lib/utils";

function Problem({ state }: { state: FormState }) {
  return (
    <p aria-live="polite" className="text-[0.95rem] text-brand-dark sm:col-span-2">
      {state.error}
    </p>
  );
}

/** A password field with an eye button to show what was typed, or hide it again. */
function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className">) {
  const [shown, setShown] = useState(false);
  return (
    <span className="relative flow-root">
      <input {...props} type={shown ? "text" : "password"} className={cn(fieldCls, "pr-11")} />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
        className="absolute right-0 bottom-0 flex h-[calc(100%-0.5rem)] w-10 items-center justify-end text-muted transition-colors hover:text-ink"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {shown && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </span>
  );
}

/** Log in with email and password; then on to the page asked for, or the account page. */
export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="grid gap-y-7">
      <input type="hidden" name="next" value={next ?? "/account"} />
      <label className="block">
        <span className={labelCls}>Email</span>
        <input name="email" type="email" required autoComplete="email" defaultValue={state.fields?.email} className={fieldCls} placeholder="you@example.com" />
      </label>
      <label className="block">
        <span className={labelCls}>Password</span>
        <PasswordInput name="password" required autoComplete="current-password" placeholder="Your password" />
      </label>
      <Problem state={state} />
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <button type="submit" disabled={pending} className={submitCls}>
          {pending ? "Logging in" : "Log in"}
          <Arrow className="h-4 w-4" />
        </button>
        <p className="text-[0.97rem]">
          New here?{" "}
          <Link href={next && next !== "/account" ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="text-ink underline underline-offset-4 hover:text-brand">
            Register
          </Link>
        </p>
      </div>
    </form>
  );
}

/** Register: name, email, phone, craft and a password, and accepting the policy; then on to `next`. */
export function RegisterForm({ craft, next }: { craft?: string; next?: string }) {
  const [state, action, pending] = useActionState(register, {});
  const f = state.fields ?? {};
  return (
    <form action={action} className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
      <input type="hidden" name="next" value={next ?? "/account"} />
      <label className="block">
        <span className={labelCls}>Full name</span>
        <input name="name" required autoComplete="name" defaultValue={f.name} className={fieldCls} placeholder="As on your ID" />
      </label>
      <label className="block">
        <span className={labelCls}>Email</span>
        <input name="email" type="email" required autoComplete="email" defaultValue={f.email} className={fieldCls} placeholder="you@example.com" />
      </label>
      <label className="block">
        <span className={labelCls}>Phone (optional)</span>
        <input name="phone" type="tel" autoComplete="tel" defaultValue={f.phone} className={fieldCls} placeholder="+91" />
      </label>
      <label className="block">
        <span className={labelCls}>Your craft</span>
        <select id={CRAFT_SELECT} name="craft" defaultValue={f.craft ?? craft ?? ""} className={cn(fieldCls, "cursor-pointer")}>
          <option value="">Choose one</option>
          {allCrafts.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={labelCls}>Password</span>
        <PasswordInput name="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" />
      </label>
      <label className="block">
        <span className={labelCls}>Password again</span>
        <PasswordInput name="confirm" required minLength={8} autoComplete="new-password" placeholder="The same again" />
      </label>
      <label className="flex items-start gap-3 text-[0.97rem] leading-relaxed sm:col-span-2">
        <input name="agree" type="checkbox" required className="mt-1.5 h-4 w-4 shrink-0 accent-[var(--color-brand)]" />
        <span>
          I accept the{" "}
          <a href={site.portal.terms} target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-4 hover:text-brand">
            Disclaimer &amp; Confidentiality Policy
          </a>
          . My work stays mine, and I&apos;ll send only work I have the rights to.
        </span>
      </label>
      <Problem state={state} />
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 sm:col-span-2">
        <button type="submit" disabled={pending} className={submitCls}>
          {pending ? "Creating your account" : "Create account"}
          <Arrow className="h-4 w-4" />
        </button>
        <p className="text-[0.97rem]">
          Already registered?{" "}
          <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="text-ink underline underline-offset-4 hover:text-brand">
            Log in
          </Link>
        </p>
      </div>
    </form>
  );
}
