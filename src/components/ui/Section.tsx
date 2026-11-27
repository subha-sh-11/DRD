import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { TextLink } from "./Buttons";
import { Reveal } from "./motion";

/** A page section on paper, the warm grey, or a dark band, with even spacing. */
export function Section({
  children,
  tone = "page",
  id,
  className,
  labelledBy,
}: {
  children: ReactNode;
  tone?: "page" | "soft" | "dark";
  id?: string;
  className?: string;
  labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("section-y scroll-mt-20", tone === "soft" && "bg-soft", tone === "dark" && "bg-film text-white/75", className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}

/**
 * How a studio site opens a section: a thin rule across the page, the title on the left, and
 * on the right a line of introduction and/or a small link ("All films →").
 */
export function RailHeading({
  id,
  title,
  text,
  link,
  dark = false,
  className,
}: {
  id?: string;
  title: ReactNode;
  text?: ReactNode;
  link?: { href: string; label: string };
  dark?: boolean;
  className?: string;
}) {
  return (
    <Reveal className={cn("grid gap-5 border-t pt-5 sm:pt-6 lg:grid-cols-2 lg:gap-16", dark ? "border-white/70" : "border-ink", className)}>
      <h2 id={id} className={cn("h2 max-w-[18ch]", dark && "text-white")}>
        {title}
      </h2>
      {(text || link) && (
        <div className="flex max-w-lg flex-col items-start gap-4 lg:justify-self-end lg:pt-1.5">
          {text && <div className={cn("text-[1.02rem] leading-relaxed", dark ? "text-white/70" : "text-body")}>{text}</div>}
          {link && (
            <TextLink href={link.href} className={dark ? "text-white" : "text-ink"}>
              {link.label}
            </TextLink>
          )}
        </div>
      )}
    </Reveal>
  );
}

/**
 * The top of an inner page, as on a film's page: the picture edge to edge under the header,
 * and the title set large over its lower part.
 */
export function PageHero({
  tag,
  title,
  intro,
  image,
  alt,
  position = "50% 50%",
  children,
}: {
  tag: string;
  title: ReactNode;
  intro?: ReactNode;
  image: string;
  alt: string;
  position?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate flex min-h-[82svh] items-end overflow-hidden bg-film text-white">
      <Image src={image} alt={alt} fill preload sizes="100vw" className="-z-20 object-cover" style={{ objectPosition: position }} />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.5)_0%,rgba(0,0,0,0)_24%,rgba(0,0,0,0.05)_45%,rgba(0,0,0,0.82)_100%)]" />
      <div className="container-page w-full pt-40 pb-12 sm:pb-16">
        <Reveal>
          <p className="tag text-white/75">{tag}</p>
          <h1 className="h1 mt-5 max-w-[15ch] text-white">{title}</h1>
        </Reveal>
        {(intro || children) && (
          <Reveal delay={0.1} className="mt-8 grid gap-7 lg:mt-10 lg:grid-cols-2 lg:items-end lg:gap-16">
            {intro && <p className="max-w-xl text-[1.08rem] leading-relaxed text-white/85">{intro}</p>}
            {children && <div className="flex flex-wrap gap-3 lg:justify-self-end">{children}</div>}
          </Reveal>
        )}
      </div>
    </section>
  );
}
