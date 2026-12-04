"use client";

import Link from "next/link";
import { Fragment } from "react";
import { useSession } from "@/components/account/SessionProvider";
import { Arrow } from "@/components/ui/Buttons";
import { family, nav, site } from "@/data/site";

type Credit = { role: string; lines: { label: string; href?: string; external?: boolean; note?: string }[] };

/** The site's links, set like a film's end credits: each role on the left, its names beside it (tablets and computers). */
const CREDITS: Credit[] = [
  { role: "Explore", lines: nav.map((n) => ({ label: n.label, href: n.href })) },
  { role: "Contact", lines: [{ label: site.email, href: `mailto:${site.email}` }] },
  { role: "Follow", lines: site.socials.map((s) => ({ label: s.label, note: s.handle, href: s.href, external: true })) },
  { role: "Policy", lines: [{ label: "Terms & policy", href: site.portal.terms, external: true }] },
  { role: "Alongside", lines: family.slice(0, 2).map((f) => ({ label: f.name })) },
];

/** Phones: ways to reach the team, as three tiles. */
const REACH = [{ label: "Email", sub: "Write to us", href: `mailto:${site.email}`, external: false }, ...site.socials.map((s) => ({ label: s.label, sub: s.handle, href: s.href, external: true }))];

/** A small arrow pointing up and out, for links that leave the page. */
function Out({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M4.5 11.5l7-7M5.5 4.5h6v6" strokeLinecap="square" />
    </svg>
  );
}

/**
 * The footer's call and its links. The call knows who is reading: anyone else is invited to
 * register (or log in); a member is welcomed back and pointed to writing to the team.
 * On phones the links are made for thumbs: the pages as big rows, the ways to reach the team as
 * tiles, and the small print in a line. On tablets and computers they are set as credits.
 */
export function FooterMain() {
  const { member } = useSession();
  const first = member?.name.trim().split(/\s+/)[0];

  return (
    <div className="container-page grid gap-12 pt-14 pb-12 sm:pt-20 md:gap-14 md:pb-14 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-24 lg:pt-24 lg:pb-20">
      {/* The call */}
      <div>
        <p className="tag text-muted">{member ? `Welcome back, ${first}` : "Registrations open · Telugu cinema"}</p>
        <p className="mt-4 max-w-[12ch] text-[clamp(2.5rem,5.2vw,5.2rem)] leading-[0.95] font-medium tracking-[-0.05em] text-balance text-ink md:mt-5">
          {member ? "Your next scene starts here." : "Your first film starts here."}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 md:mt-9">
          <Link
            href={member ? `${site.account.home}#write` : site.account.register}
            className="tag group inline-flex h-14 items-center gap-4 bg-brand px-7 text-[0.9rem] text-white transition-colors duration-300 hover:bg-brand-dark max-md:w-full max-md:justify-between"
          >
            {member ? "Write to the team" : "Register"}
            <Arrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link
            href={member ? site.account.home : site.account.login}
            className="text-[1rem] text-body underline-offset-4 transition-colors duration-300 hover:text-brand hover:underline max-md:w-full max-md:text-center"
          >
            {member ? "Your profile" : "Already registered? Log in"}
          </Link>
        </div>
      </div>

      {/* Phones: the pages as big rows, the team as tiles, the small print in a line */}
      <div className="md:hidden">
        <nav aria-label="Footer" className="border-t border-ink">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="flex items-center justify-between border-b border-line py-4 text-[1.75rem] leading-none font-medium tracking-[-0.035em] text-ink active:text-brand">
              {n.label}
              <Arrow className="h-5 w-5 text-muted" />
            </Link>
          ))}
        </nav>

        <div className="mt-8 grid grid-cols-3 gap-2">
          {REACH.map((r) => (
            <a
              key={r.label}
              href={r.href}
              {...(r.external && { target: "_blank", rel: "noopener noreferrer" })}
              className="flex h-24 flex-col justify-between bg-soft p-3 text-ink transition-colors duration-300 active:bg-ink active:text-white"
            >
              <Out className="h-4 w-4 self-end" />
              <span>
                <span className="block text-[1.05rem] leading-tight font-medium">{r.label}</span>
                <span className="mt-0.5 block truncate text-[0.72rem] text-muted">{r.sub}</span>
              </span>
            </a>
          ))}
        </div>

        <p className="mt-8 text-[0.88rem] leading-relaxed text-muted">
          Alongside {family[0].name} and {family[1].name}.{" "}
          <a href={site.portal.terms} target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-4">
            Terms &amp; policy
          </a>
        </p>
      </div>

      {/* Tablets and computers: the credits */}
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-6 border-t border-line pt-10 max-md:hidden sm:gap-x-10 lg:min-w-[26rem] lg:self-end lg:border-t-0 lg:pt-0">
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
