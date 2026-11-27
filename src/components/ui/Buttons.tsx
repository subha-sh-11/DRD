import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Arrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("h-4 w-4", className)} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M2 8h11.5M9.5 4l4 4-4 4" strokeLinecap="square" />
    </svg>
  );
}

export function PlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("h-3.5 w-3.5", className)} fill="currentColor" aria-hidden="true">
      <path d="M4 2.5v11l9-5.5-9-5.5z" />
    </svg>
  );
}

const isExternal = (href: string) => /^https?:/.test(href);

const styles = {
  /** Register: the one orange button. */
  primary: "bg-brand text-white hover:bg-brand-dark",
  /** Outlined in black, on paper. */
  secondary: "text-ink ring-1 ring-inset ring-ink hover:bg-ink hover:text-white",
  /** Solid white, on pictures and dark bands. */
  light: "bg-white text-ink hover:bg-white/85",
  /** Outlined in white, on pictures and dark bands. */
  ghost: "text-white ring-1 ring-inset ring-white/70 hover:bg-white hover:text-ink",
  /** Solid black, on the orange (where an orange button would be lost). */
  ink: "bg-ink text-white hover:bg-white hover:text-ink",
} as const;

export type ButtonVariant = keyof typeof styles;

/** Square-cornered, with a small upper-case label, like a studio's ticket button. */
export const buttonClass = (variant: ButtonVariant = "primary", className?: string) =>
  cn("tag inline-flex h-12 items-center justify-center gap-2.5 px-6 transition-colors duration-300", styles[variant], className);

export function Button({ href, children, variant = "primary", className }: { href: string; children: ReactNode; variant?: ButtonVariant; className?: string }) {
  const cls = buttonClass(variant, className);
  return isExternal(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

/** A small upper-case link with an arrow, as at the end of a studio's rail ("All films →"). */
export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const cls = cn("tag group inline-flex items-center gap-2 transition-colors duration-300 hover:text-brand", className);
  const inner = (
    <>
      {children}
      <Arrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
    </>
  );
  return isExternal(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}
