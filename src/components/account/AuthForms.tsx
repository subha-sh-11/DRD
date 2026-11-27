"use client";

import Link from "next/link";
import { useActionState } from "react";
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
        <input name="password" type="password" required autoComplete="current-password" className={fieldCls} placeholder="Your password" />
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
        <input name="password" type="password" required minLength={8} autoComplete="new-password" className={fieldCls} placeholder="At least 8 characters" />
      </label>
      <label className="block">
        <span className={labelCls}>Password again</span>
        <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={fieldCls} placeholder="The same again" />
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
