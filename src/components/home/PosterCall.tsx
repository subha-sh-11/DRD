"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { MessageForm } from "@/components/account/MessageForm";
import { useSession } from "@/components/account/SessionProvider";
import { useRange } from "@/lib/useRange";

/** The poster, and its own orange (sampled from its edge), which the whole section is painted in. */
const POSTER = { src: "/images/chapters/poster-hd.jpg", w: 2000, h: 2800, ground: "#fa580a" };

/** Softens the poster's edge into the orange, so it reads as printed on the wall rather than placed on it. */
const FEATHER = {
  maskImage: "linear-gradient(90deg, transparent, #000 3%, #000 97%, transparent), linear-gradient(180deg, transparent, #000 2%, #000 98%, transparent)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
} as const;

/*
 * The closing call, as one printed spread in the poster's own orange: the Dil Raju Dreams poster
 * (a film crew at work around the name) standing large on the left, settling in as it comes into
 * view, and beside it, in the poster's black, a message to the team. Anyone can type one; someone
 * not logged in is asked to log in or register when they send it, and it goes once they are in
 * (see MessageForm).
 */
export function PosterCall() {
  const reduce = useReducedMotion();
  const { member } = useSession();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const settle = useRange(p, [0.05, 0.5], [1.08, 1]);
  const drift = useRange(p, [0, 1], ["3%", "-3%"]);

  return (
    <section
      ref={ref}
      className="relative overflow-hidden text-ink"
      style={{ backgroundColor: POSTER.ground }}
      aria-labelledby="poster-title"
      data-header-dark="true"
    >
      <div className="container-page grid items-center gap-x-[5vw] gap-y-12 py-[9svh] lg:min-h-[100svh] lg:grid-cols-[auto_minmax(0,1fr)] lg:py-[6svh] flat:grid-cols-[auto_minmax(0,1fr)] flat:py-[6svh]">
        {/* The poster, full height */}
        <motion.div
          className="relative mx-auto w-full max-w-[30rem] lg:h-[88svh] lg:w-auto lg:max-w-none flat:sticky flat:top-[6svh] flat:h-[88svh] flat:w-auto flat:max-w-none flat:self-start"
          style={{ aspectRatio: `${POSTER.w} / ${POSTER.h}`, ...(reduce ? {} : { scale: settle, y: drift }) }}
        >
          <div className="absolute inset-0" style={FEATHER}>
            <Image
              src={POSTER.src}
              alt="Dil Raju Dreams poster: a film crew at work, carrying lights, cameras and a clapperboard, around the name"
              fill
              sizes="(min-width: 1024px) 63svh, 90vw"
              className="object-contain"
            />
          </div>
        </motion.div>

        {/* Write to the team */}
        <div className="w-full max-w-[38rem]">
          <p className="tag text-ink/70">Next on the poster</p>
          <h2 id="poster-title" className="mt-5 text-[clamp(2.3rem,3.6vw,4.6rem)] leading-[0.95] font-medium tracking-[-0.05em]">
            Your name belongs on a poster like this.
          </h2>
          <p className="mt-6 max-w-[42ch] text-[clamp(1.02rem,1.15vw,1.2rem)] leading-relaxed text-ink/80">
            Every name on a film poster was once a beginner&apos;s. Tell the Dil Raju Dreams team about your work and the film you want to make.
          </p>
          <div className="mt-10 border-t border-ink pt-8" id="write-poster">
            {member && (
              <p className="tag mb-6 text-ink/70">
                Writing as <span className="text-ink">{member.name}</span> · {member.email}
              </p>
            )}
            <MessageForm tone="orange" />
          </div>
        </div>
      </div>
    </section>
  );
}
