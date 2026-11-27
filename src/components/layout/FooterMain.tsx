"use client";

import Link from "next/link";
import { Fragment } from "react";
import { useSession } from "@/components/account/SessionProvider";
import { Arrow } from "@/components/ui/Buttons";
import { family, nav, site } from "@/data/site";

type Credit = { role: string; lines: { label: string; href?: string; external?: boolean; note?: string }[] };

/** The site's links, set like a film's end credits: each role on the left, its names beside it. */
const CREDITS: Credit[] = [
  { role: "Explore", lines: nav.map((n) => ({ label: n.label, href: n.href })) },
  { role: "Contact", lines: [{ label: site.email, href: `mailto:${site.email}` }] },
  { role: "Follow", lines: site.socials.map((s) => ({ label: s.label, note: s.handle, href: s.href, external: true })) },
  { role: "Policy", lines: [{ label: "Terms & policy", href: site.portal.terms, external: true }] },
  { role: "Alongside", lines: family.slice(0, 2).map((f) => ({ label: f.name })) },
];

/**
 * The footer's call and its credits. The call knows who is reading: anyone else is invited to
 * register (or log in); a member is welcomed back and pointed to writing to the team.
 */
export function FooterMain() {
  const { member } = useSession();
  const first = member?.name.trim().split(/\s+/)[0];

  return (
    <div className="container-page grid gap-14 pt-16 pb-14 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-24 lg:pt-24 lg:pb-20">
      {/* The call */}
      <div>
        <p className="tag text-muted">{member ? `Welcome back, ${first}` : "Registrations open · Telugu cinema"}</p>
        <p className="mt-5 max-w-[12ch] text-[clamp(2.5rem,5.2vw,5.2rem)] leading-[0.95] font-medium tracking-[-0.05em] text-balance text-ink">
          {member ? "Your next scene starts here." : "Your first film starts here."}
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
          <Link
            href={member ? `${site.account.home}#write` : site.account.register}
            className="tag group inline-flex h-14 items-center gap-4 bg-brand px-7 text-[0.9rem] text-white transition-colors duration-300 hover:bg-brand-dark"
          >
            {member ? "Write to the team" : "Register"}
            <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link href={member ? site.account.home : site.account.login} className="text-[1rem] text-body underline-offset-4 transition-colors duration-300 hover:text-brand hover:underline">
            {member ? "Your profile" : "Already registered? Log in"}
          </Link>
        </div>
      </div>

      {/* The credits */}
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-6 border-t border-line pt-10 sm:gap-x-10 lg:min-w-[26rem] lg:self-end lg:border-t-0 lg:pt-0">
        {CREDITS.map((c) => (
          <Fragment key={c.role}>
            <dt className="tag pt-[0.3rem] text-right text-muted">{c.role}</dt>
            <dd className="grid gap-1.5">
              {c.lines.map((l) => {
                const body = (
                  <>
                    {l.label}
                    {l.note && <span className="text-muted"> {l.note}</span>}
                  </>
                );
                if (!l.href) return <span key={l.label} className="text-[1.02rem] text-ink">{body}</span>;
                return l.external || l.href.startsWith("mailto:") ? (
                  <a
                    key={l.label}
                    href={l.href}
                    {...(l.external && { target: "_blank", rel: "noopener noreferrer" })}
                    className="w-fit text-[1.02rem] break-all text-ink transition-colors duration-300 hover:text-brand"
                  >
                    {body}
                  </a>
                ) : (
                  <Link key={l.label} href={l.href} className="w-fit text-[1.02rem] text-ink transition-colors duration-300 hover:text-brand">
                    {body}
                  </Link>
                );
              })}
            </dd>
          </Fragment>
        ))}
      </dl>
    </div>
  );
}
