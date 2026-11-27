"use client";

import type { CSSProperties, ReactNode } from "react";
import { useRef } from "react";
import Image from "next/image";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Arrow } from "@/components/ui/Buttons";
import { MarkOpening } from "@/components/home/MarkOpening";
import { launchpad, site } from "@/data/site";
import { cn } from "@/lib/utils";
import { useRange } from "@/lib/useRange";

/*
 * The home page's opening, told over two screens of scrolling on one pinned stage:
 *   1. the hero: the DRD mark opens into "Dil Raju Dreams" over a reel of film running with the
 *      directors Dil Raju gave a first film, at work on set, with the question, Register, and
 *      Dil Raju and Sirish. Scrolling lifts the name and the reel away and lowers the row;
 *   2. the film set: an orange curtain rises over the hero onto an overhead film set, and each
 *      member of the crew is named in turn, around "Every craft that makes a film". Each name
 *      opens the Register page with that craft chosen.
 * With reduced motion the two are simply stacked, already in place.
 */

/** Everything under the mark rises in once it has opened (CSS, see globals.css). */
const after = (s: number) => ({ animationDelay: `${s}s` }) as CSSProperties;

export function HeroSequence() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // Once the orange curtain has risen past the header, tell the header it sits on a dark picture (see Header)
  const stage = useRef<HTMLDivElement>(null);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (stage.current) stage.current.dataset.headerDark = String(v > 0.26);
  });

  const start = useMotionValue(0);
  const end = useMotionValue(1);

  if (reduce) {
    return (
      <>
        <Stage>
          <HeroFrame p={start} />
        </Stage>
        <Stage dark>
          <SetFrame p={end} />
        </Stage>
      </>
    );
  }

  return (
    <div ref={ref} className="relative h-[300svh]">
      <div ref={stage} className="sticky top-0 h-[100svh] overflow-hidden bg-page">
        <SetFrame p={scrollYProgress} />
        <HeroFrame p={scrollYProgress} />
      </div>
    </div>
  );
}

function Stage({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <div className="relative h-[100svh] min-h-[600px] overflow-hidden bg-page" data-header-dark={dark ? "true" : undefined}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ 1. The hero */

function HeroFrame({ p }: { p: MotionValue<number> }) {
  const nameY = useRange(p, [0.016, 0.29], ["0vh", "-34vh"]);
  const nameScale = useRange(p, [0.016, 0.29], [1, 1.08]);
  const nameOpacity = useRange(p, [0.064, 0.256], [1, 0]);
  const rowY = useRange(p, [0.016, 0.256], ["0vh", "30vh"]);
  const rowOpacity = useRange(p, [0.032, 0.128], [1, 0]);
  const visibility = useTransform(p, (v) => (v > 0.32 ? "hidden" : "visible"));

  return (
    <motion.section className="absolute inset-0 flex flex-col pt-[72px]" style={{ visibility }} aria-labelledby="hero-title">
      {/* The name over the reel of directors' first films; the two lift away together on scroll */}
      <motion.div className="flex shrink-0 flex-col lg:min-h-0 lg:flex-1" style={{ y: nameY, scale: nameScale, opacity: nameOpacity }}>
        <div className="container-page flex w-full items-center py-[2.5svh] lg:flex-1 lg:py-[3svh]">
          {/* Most of the width, but never taller than the window can spare */}
          <h1 id="hero-title" className="mx-auto w-full sm:w-[86%] sm:max-w-[calc(100svh*1.45)] flat:max-w-[calc(100svh*1.1)]">
            <span className="sr-only">Dil Raju Dreams</span>
            <MarkOpening className="block w-full" />
          </h1>
        </div>
        <FilmStrip />
      </motion.div>

      <div className="container-page flex min-h-0 w-full flex-1 flex-col lg:block lg:flex-none">
        <motion.div
          className="flex min-h-0 flex-1 flex-col border-b border-ink pt-[2.5svh] lg:grid lg:flex-none lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12 lg:pt-[3svh] xl:gap-16"
          style={{ y: rowY, opacity: rowOpacity }}
        >
          <div className="shrink-0 pb-6 sm:pb-8 lg:pb-10 short:pb-5 flat:flex flat:items-end flat:justify-between flat:gap-6 flat:pb-3">
            <div className="drd-rise" style={after(2.05)}>
              <p className="tag text-muted">Registrations open · Telugu cinema</p>
              <p className="mt-3 text-[clamp(2.3rem,4.6vw,4.8rem)] leading-[0.95] font-medium tracking-[-0.045em] whitespace-nowrap text-ink sm:mt-4">Why not you?</p>
              <p className="mt-3 max-w-[40ch] text-[clamp(1rem,1.3vw,1.35rem)] leading-snug text-ink sm:mt-5 flat:hidden">
                Producer Dil Raju&apos;s open door for new writers, directors, actors and technicians, and their first films.
              </p>
            </div>
            <a
              href={site.account.register}
              className="drd-rise tag mt-6 flex h-14 w-full items-center justify-between bg-brand px-7 text-[0.92rem] text-white transition-colors duration-300 hover:bg-brand-dark sm:mt-8 sm:h-16 sm:w-80 short:mt-5 short:h-14 flat:mt-0 flat:h-12 flat:w-64 flat:shrink-0"
              style={after(2.2)}
            >
              Register now
              <Arrow className="h-5 w-5" />
            </a>
          </div>
          {/* Phones and tablets: as tall as the space left allows (none on the shortest screens); wide screens: beside the words */}
          <figure className="drd-rise flex min-h-0 flex-1 items-end justify-center lg:block lg:flex-none flat:hidden [@media(max-height:620px)_and_(orientation:portrait)]:hidden" style={after(2.3)}>
            <Image
              src="/images/hero/dil-raju-sirish.webp"
              alt="Dil Raju and Sirish at the launch of Dil Raju Dreams, June 2025"
              width={1099}
              height={655}
              preload
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="block h-full max-h-[30svh] w-auto object-contain object-bottom lg:mx-0 lg:h-[clamp(14rem,min(25vw,34svh),25rem)] lg:max-h-none"
            />
          </figure>
        </motion.div>
      </div>
    </motion.section>
  );
}

/**
 * The reel's frames: the directors Dil Raju gave a first film, at work on set, two shots each,
 * one round of all six and then the second shots.
 */
const AT_WORK = [0, 1].flatMap((k) => launchpad.map((l) => ({ src: l.atWork[k], director: l.director, film: l.film, year: l.year })));

/**
 * A reel of 35mm film across the whole width, running with those directors at work, each with the
 * director's name and first film along the bottom of the frame. Once the name has formed it is
 * pulled in from the right, then it keeps rolling (paused under the pointer).
 *
 * Sizes are in multiples of the strip's height (--h): each frame and the gap after it come to
 * 0.56 + 0.04 = 0.6, five sprocket holes of 0.12, so any number of frames is a whole number of
 * holes long and the loop joins without a jump.
 */
function FilmStrip() {
  const pass = [...AT_WORK, ...AT_WORK]; // long enough to fill the widest window
  return (
    <div
      aria-hidden="true"
      className="drd-fade relative h-[var(--h)] shrink-0 overflow-hidden bg-film [--h:16svh] sm:[--h:clamp(9rem,26svh,24rem)] short:[--h:18svh] flat:[--h:15svh]"
      style={after(1.7)}
    >
      <div className="drd-reel absolute inset-0" style={after(1.7)}>
        <div className="drd-roll absolute inset-y-0 left-0 flex w-max items-center gap-[calc(var(--h)*0.04)] px-[calc(var(--h)*0.02)]">
          <div className="drd-sprockets absolute inset-x-0 top-0 h-[12%]" />
          <div className="drd-sprockets absolute inset-x-0 bottom-0 h-[12%]" />
          {[...pass, ...pass].map((f, i) => (
            <div key={i} className="relative h-[calc(var(--h)*0.74)] w-[calc(var(--h)*0.56)] shrink-0 overflow-hidden">
              <Image src={f.src} alt="" fill sizes="(min-width: 640px) 15vh, 9vh" className="object-cover" />
              <div className="absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2.5 pt-10 pb-2 sm:block flat:hidden">
                <p className="tag text-[0.64rem] leading-tight text-white">{f.director}</p>
                <p className="mt-0.5 text-[0.62rem] leading-tight text-white/70">
                  First film: {f.film}, {f.year}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ 2. The film set */

/** The overhead film set on the DRD orange, and where each member of the crew stands in it (fractions of the picture). */
const SET = "/images/chapters/film-set-orange.jpg";
/** `as`: the craft to register under (one of allCrafts), picked for them on the Register page. */
const ON_SET: { craft: string; as: string; x: number; y: number; side?: "left" | "right" }[] = [
  { craft: "Lighting", as: "Other", x: 0.075, y: 0.14 },
  { craft: "Sound", as: "Other", x: 0.86, y: 0.135 },
  { craft: "Cast", as: "Actor", x: 0.375, y: 0.29, side: "left" },
  { craft: "Make-up", as: "Other", x: 0.69, y: 0.33, side: "right" },
  { craft: "Cinematographer", as: "Cinematographer", x: 0.105, y: 0.4 },
  { craft: "Assistant director", as: "Writer & Director", x: 0.895, y: 0.64 },
  { craft: "Director", as: "Writer & Director", x: 0.13, y: 0.765 },
];

/** Feathers a picture's edges into the orange around it. */
const FEATHER: CSSProperties = {
  maskImage: "linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent), linear-gradient(180deg, transparent, #000 4%, #000 96%, transparent)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
};

function SetFrame({ p }: { p: MotionValue<number> }) {
  // An orange curtain rises over the hero, the camera pulls back over the set, then each craft is named
  const curtain = useRange(p, [0.064, 0.272], [100, 0]);
  const clipPath = useTransform(curtain, (t) => `inset(${t}% 0 0 0)`);
  const pull = useRange(p, [0.096, 0.544], [1.2, 1]);
  const textOpacity = useRange(p, [0.24, 0.37], [0, 1]);
  const textY = useRange(p, [0.24, 0.37], [30, 0]);

  return (
    <motion.section
      className="absolute inset-0 overflow-hidden bg-[linear-gradient(180deg,#f36005,#d05003)] text-white"
      style={{ clipPath }}
      aria-labelledby="crew-title"
    >
      {/* The set: on phones and tablets centred under the header; on wide screens standing at the right, full height */}
      <motion.div
        className="absolute top-[72px] left-1/2 aspect-[880/1168] h-[min(58svh,calc(100vw*1.3273))] -translate-x-1/2 lg:top-0 lg:right-[3vw] lg:left-auto lg:h-[100svh] lg:translate-x-0 flat:top-0 flat:right-[3vw] flat:left-auto flat:h-[100svh] flat:translate-x-0"
        style={{ scale: pull, transformOrigin: "50% 40%" }}
      >
        <div className="absolute inset-0" style={FEATHER}>
          <Image src={SET} alt="" fill sizes="(min-width: 1024px) 76vh, 60vh" className="object-cover" />
        </div>
        {ON_SET.map((c, i) => (
          <CraftLabel key={c.craft} craft={c.craft} as={c.as} x={c.x} y={c.y} side={c.side} i={i} p={p} />
        ))}
      </motion.div>

      {/* (the full-width text layer lets the pointer through to the crafts on the set) */}
      <motion.div className="pointer-events-none container-page absolute inset-x-0 bottom-[5svh] lg:top-1/2 lg:bottom-auto lg:-translate-y-1/2 flat:top-1/2 flat:bottom-auto flat:-translate-y-1/2" style={{ opacity: textOpacity, y: textY }}>
        <div className="pointer-events-auto max-w-[36rem] lg:max-w-[min(36rem,34vw)] flat:max-w-[48vw]">
          <p className="tag text-white/85">Every department of a film</p>
          <h2 id="crew-title" className="mt-4 text-[clamp(2.3rem,4.6vw,5.4rem)] leading-[0.98] font-medium tracking-[-0.045em] text-white">
            Every craft that makes a film.
          </h2>
          <p className="mt-5 hidden max-w-[40ch] text-[clamp(1rem,1.2vw,1.2rem)] leading-relaxed text-white sm:block flat:hidden">
            Writers, directors, cinematographers, editors, composers, lyricists, actors and designers. Whatever you do, register under your craft.
          </p>
          <p className="tag mt-5 inline-flex items-center gap-2 text-white">
            Pick your craft on the set to register
            <Arrow className="h-4 w-4" />
          </p>
        </div>
      </motion.div>
    </motion.section>
  );
}

/**
 * A craft named on the set: a ring on the person and a tag beside it, popping in one after
 * another. Each opens the Register page with that craft already chosen.
 */
function CraftLabel({ craft, as, x, y, side, i, p }: { craft: string; as: string; x: number; y: number; side?: "left" | "right"; i: number; p: MotionValue<number> }) {
  const start = 0.38 + i * 0.056;
  const opacity = useRange(p, [start, start + 0.064], [0, 1]);
  const scale = useRange(p, [start, start + 0.064], [0.3, 1]);
  const visibility = useTransform(opacity, (o) => (o < 0.05 ? "hidden" : "visible"));
  const toLeft = side ? side === "left" : x > 0.6; // people on the right get their tag on the left
  return (
    <motion.a
      href={`${site.account.register}?craft=${encodeURIComponent(as)}`}
      aria-label={`Register as ${craft}`}
      className="group absolute outline-none"
      style={{ left: `${x * 100}%`, top: `${y * 100}%`, opacity, visibility }}
    >
      <motion.span
        className="absolute -top-2 -left-2 h-4 w-4 rounded-full border-2 border-white bg-white/30 shadow-[0_0_0_6px_rgba(255,255,255,0.18)] transition-colors duration-300 group-hover:bg-white"
        style={{ scale }}
      />
      <span className={cn("absolute top-0 flex -translate-y-1/2 items-center whitespace-nowrap", toLeft ? "right-3 flex-row-reverse" : "left-3")}>
        <span className="h-px w-4 bg-white lg:w-7" />
        <span className="tag flex items-center gap-1.5 bg-ink px-2 py-1 text-[0.62rem] text-white transition-colors duration-300 group-hover:bg-white group-hover:text-ink group-focus-visible:bg-white group-focus-visible:text-ink sm:text-[0.72rem] lg:px-2.5 lg:py-1.5 lg:text-[0.8rem]">
          {craft}
          <Arrow className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
        </span>
      </span>
    </motion.a>
  );
}
