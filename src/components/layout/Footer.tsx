import { FooterWrite } from "@/components/account/FooterWrite";
import { FooterMain } from "@/components/layout/FooterMain";
import { site } from "@/data/site";

/**
 * The close of every page, like the end of a film: writing to the team (on pages without their own
 * form), the call to register, the credits, the name across the full width in the mark's colours
 * (orange D and R, grey D), and a last line.
 */
export function Footer() {
  return (
    <footer className="border-t border-ink bg-page text-[0.97rem]">
      {/* Write to us (not on pages that have their own message form) */}
      <FooterWrite />

      <FooterMain />

      {/*
        The name across the page, as plain text sized to the column's width (16cqw: in Jost at this
        tracking the name is 6.21 times as wide as its type size, so it spans the column). Not an SVG
        stretched with textLength: Safari spreads coloured letters in such text apart.
      */}
      <div className="container-page" aria-hidden="true">
        <div className="[container-type:inline-size]">
          <p className="pb-[0.04em] text-[16cqw] leading-[0.92] font-medium tracking-[-0.055em] whitespace-nowrap text-ink">
            <span className="text-brand">D</span>il <span className="text-brand">R</span>aju <span className="text-[#66646a]">D</span>reams
          </p>
        </div>
      </div>

      <div className="container-page">
        <div className="tag flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-line py-6 text-muted">
          <span>
            © {new Date().getFullYear()} {site.name} · Hyderabad, India
          </span>
          <a href="#main" className="inline-flex items-center gap-2 text-ink transition-colors duration-300 hover:text-brand">
            Back to top
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M8 14V2.5M4 6.5l4-4 4 4" strokeLinecap="square" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
