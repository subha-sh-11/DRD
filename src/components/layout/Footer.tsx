import Link from "next/link";
import { Button } from "@/components/ui/Buttons";
import { FooterWrite } from "@/components/account/FooterWrite";import { family, nav, site } from "@/data/site";

const linkCls = "text-body transition-colors duration-300 hover:text-brand";

/**
 * The close of every page, as studio sites end theirs: writing to the team (for members, who log
 * in first), the invitation, the links, and the name set across the full width of the page.
 */
export function Footer() {
  return (
    <footer className="border-t border-ink bg-page text-[0.97rem]">
      {/* Write to us (not on pages that have their own message form) */}
      <FooterWrite />

      <div className="container-page grid gap-14 pt-14 pb-12 sm:pt-20 lg:grid-cols-[1.25fr_2fr] lg:gap-20">
        <div>
          <p className="h2 max-w-[13ch]">Your first film starts here.</p>
          <p className="mt-5 max-w-sm leading-relaxed">Register with your name, email and craft, then write to the team about your work.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={site.account.register}>Register</Button>
            <Button href={site.account.login} variant="secondary">
              Log in
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
          <nav aria-label="Footer">
            <p className="tag text-muted">Explore</p>
            <ul className="mt-5 space-y-2.5">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={linkCls}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="tag text-muted">Account</p>
            <ul className="mt-5 space-y-2.5">
              <li>
                <a href={site.account.register} className={linkCls}>
                  Register
                </a>
              </li>
              <li>
                <a href={site.account.login} className={linkCls}>
                  Log in
                </a>
              </li>
              <li>
                <a href={site.portal.terms} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  Terms & policy
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="tag text-muted">Contact</p>
            <ul className="mt-5 space-y-2.5">
              <li>
                <a href={`mailto:${site.email}`} className={linkCls}>
                  {site.email}
                </a>
              </li>
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" className={linkCls}>
                    {s.label} <span className="text-muted">{s.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* The name across the page. The SVG keeps it exactly as wide as the column at any size. */}
      <div className="container-page" aria-hidden="true">
        <svg viewBox="0 0 1000 170" className="block w-full text-ink">
          <text x="0" y="126" textLength="1000" lengthAdjust="spacing" fill="currentColor" style={{ font: "500 168px var(--font-jost), sans-serif", letterSpacing: "-0.055em" }}>
            Dil Raju Dreams
          </text>
        </svg>
      </div>

      <div className="container-page">
        <p className="tag flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-line py-6 text-muted">
          <span>
            © {new Date().getFullYear()} {site.name}
          </span>
          <span>Alongside {family[0].name} and {family[1].name}</span>
          <span>Hyderabad, India</span>
        </p>
      </div>
    </footer>
  );
}
