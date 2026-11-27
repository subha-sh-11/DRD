"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/components/account/SessionProvider";
import { nav, site } from "@/data/site";
import { cn } from "@/lib/utils";

/** The DRD mark and the name beside it. */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Image src="/brand/drd-mark.png" alt="" width={183} height={202} loading="eager" className="h-8 w-auto" />
      <span className={cn("text-[1.05rem] font-medium tracking-[-0.02em] whitespace-nowrap transition-colors duration-500", light ? "text-white" : "text-ink")}>Dil Raju Dreams</span>
    </span>
  );
}

/** Pages that open on a full-bleed picture, where the header sits on the picture. */
const OVER_PICTURE = ["/about", "/crafts", "/upcoming"];

/**
 * As on a studio's site: links on the left, the mark in the middle, Log in and Register on the
 * right. Over a page's opening picture it is clear with white type; once the page moves it
 * becomes a paper bar. Over the home page's red and dark scenes (anything marked
 * data-header-dark="true" that runs under it) it turns clear with white type, so it blends into
 * the picture. It slides away while you scroll down, so pictures get the whole screen, and comes
 * back as soon as you scroll up. Log in and Register go to the site's own account pages; once
 * logged in, they become the member's name (to their profile) and "Write to us".
 */
export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [away, setAway] = useState(false);
  const [overDark, setOverDark] = useState(false);
  const { member } = useSession();
  const account = member
    ? { quiet: { href: site.account.home, label: "Your profile" }, loud: { href: `${site.account.home}#write`, label: "Write to us" } }
    : { quiet: { href: site.account.login, label: "Log in" }, loud: { href: site.account.register, label: "Register" } };
  const first = member?.name.trim().split(/\s+/)[0];

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    // Is a dark section running under the header's bar? (Checked a frame later, once the
    // scroll-linked scenes have updated their own marks.)
    const probe = () => {
      frame = 0;
      const mid = 36;
      const dark = Array.from(document.querySelectorAll<HTMLElement>('[data-header-dark="true"]')).some((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= mid && r.bottom >= mid;
      });
      setOverDark(dark);
    };
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (!frame) frame = requestAnimationFrame(probe);
      // Ignore tiny movements; near the top it always shows
      if (Math.abs(y - last) < 8) return;
      setAway(y > last && y > 120);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  const onPicture = OVER_PICTURE.includes(pathname) && !scrolled && !open;
  const clear = onPicture || (overDark && !open);
  const hidden = away && !open;
  const links = nav.filter((n) => n.href !== "/");
  const active = (href: string) => pathname.startsWith(href);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,color,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
        clear ? "text-white" : "bg-page/95 text-ink backdrop-blur-md",
        hidden && "-translate-y-full",
      )}
      onFocusCapture={() => setAway(false)}
    >
      {/* A soft shade under the header, so white type reads on any picture */}
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 top-0 -z-10 h-36 bg-gradient-to-b from-black/50 to-transparent transition-opacity duration-500", onPicture ? "opacity-100" : "opacity-0")} />

      <div className="container-page grid h-[72px] grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="-ml-2 grid h-10 w-10 place-items-center md:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M3 8h18M3 16h18" />}
            </svg>
          </button>
          <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
            {links.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={active(n.href) ? "page" : undefined}
                className={cn("tag relative py-2 transition-opacity duration-300 hover:opacity-100", active(n.href) ? "opacity-100" : "opacity-75")}
              >
                {n.label}
                {active(n.href) && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-current" />}
              </Link>
            ))}
          </nav>
        </div>

        <Link href="/" aria-label="Dil Raju Dreams, home" className="justify-self-center">
          <Logo light={clear} />
        </Link>

        <div className="flex items-center justify-end gap-6">
          {member ? (
            // The member's name and initial, to their profile
            <Link href={site.account.home} aria-label={`Your profile: ${member.name}`} className="group flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={cn(
                  "grid h-9 w-9 place-items-center text-[0.95rem] font-medium uppercase transition-colors duration-300",
                  clear ? "bg-white text-ink" : "bg-ink text-white group-hover:bg-brand",
                )}
              >
                {first?.[0]}
              </span>
              <span className="tag hidden max-w-[12rem] truncate opacity-90 transition-opacity duration-300 group-hover:opacity-100 sm:inline">{first}</span>
            </Link>
          ) : (
            <Link href={account.quiet.href} className="tag hidden opacity-75 transition-opacity duration-300 hover:opacity-100 sm:inline">
              {account.quiet.label}
            </Link>
          )}
          <Link
            href={account.loud.href}
            className={cn(
              "tag hidden h-10 items-center px-5 transition-colors duration-300 sm:inline-flex",
              overDark && !open ? "bg-white text-ink hover:bg-page" : "bg-brand text-white hover:bg-brand-dark",
            )}
          >
            {account.loud.label}
          </Link>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Menu" className="h-[calc(100svh-72px)] overflow-y-auto bg-page md:hidden" data-lenis-prevent>
          <ul className="container-page pt-6">
            {nav.map((n) => (
              <li key={n.href} className="border-b border-line">
                <Link href={n.href} className={cn("block py-4 text-[2.1rem] leading-tight font-medium tracking-[-0.04em]", pathname === n.href ? "text-ink" : "text-ink/45")}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="container-page mt-8 flex gap-3 pb-10">
            <Link href={account.loud.href} className="tag inline-flex h-12 flex-1 items-center justify-center bg-brand text-white">
              {account.loud.label}
            </Link>
            <Link href={account.quiet.href} className="tag inline-flex h-12 flex-1 items-center justify-center text-ink ring-1 ring-ink ring-inset">
              {account.quiet.label}
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
