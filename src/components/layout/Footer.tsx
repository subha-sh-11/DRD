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

      {/* The name across the page. The SVG keeps it exactly as wide as the column at any size. */}
      <div className="container-page" aria-hidden="true">
        <svg viewBox="0 0 1000 170" className="block w-full text-ink">
          <text x="0" y="126" textLength="1000" lengthAdjust="spacing" fill="currentColor" style={{ font: "500 168px var(--font-jost), sans-serif", letterSpacing: "-0.055em" }}>
            <tspan fill="var(--color-brand)">D</tspan>il <tspan fill="var(--color-brand)">R</tspan>aju <tspan fill="#66646a">D</tspan>reams
          </text>
        </svg>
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
