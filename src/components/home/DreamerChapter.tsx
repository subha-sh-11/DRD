"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRange } from "@/lib/useRange";

/** The picture (16:9): a young man at his desk at night, under one lamp; where the lamp's bulb is. */
const DREAMER = { src: "/images/chapters/dreamer-4k.jpg", bulb: { x: 0.405, y: 0.555 }, focus: 0.49 };

/*
 * Where every film begins. The screen is dark; as you scroll, the desk lamp flickers on and its
 * light spreads out from the bulb until the whole room is lit, and the words come up beside it.
 * Pinned for a little over a screen of scrolling. With reduced motion the room is simply lit.
 */
export function DreamerChapter() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // The bulb flickers, catches, then the light spreads (radius in vmax)
  const bulb = useRange(p, [0.02, 0.05, 0.07, 0.09, 0.12], [0, 1, 0.2, 1, 1]);
  const reach = useRange(p, [0.1, 0.55], [0, 150]);
  const dark = useTransform(reach, (r) => `radial-gradient(circle at ${DREAMER.bulb.x * 100}% ${DREAMER.bulb.y * 100}%, transparent ${r * 0.45}vmax, #000 ${r}vmax)`);
  const textOpacity = useRange(p, [0.42, 0.56], [0, 1]);
  const textY = useRange(p, [0.42, 0.56], [36, 0]);

  return (
    <section ref={ref} className={reduce ? "relative bg-black" : "relative h-[230svh] bg-black"} aria-labelledby="dreamer-title" data-header-dark="true">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* The picture as a 16:9 box covering the screen; on tall screens it is shifted to keep the lamp and the man in view */}
        <div
          className="absolute top-1/2 aspect-video w-[max(100vw,177.78svh)] -translate-y-1/2"
          style={{ left: `clamp(calc(100vw - max(100vw, 177.78svh)), calc(50vw - ${DREAMER.focus} * max(100vw, 177.78svh)), 0px)` }}
        >
          <Image src={DREAMER.src} alt="" fill sizes="(max-aspect-ratio: 16/9) 178vh, 100vw" className="object-cover" />
          <div aria-hidden="true" className="drd-grain absolute inset-0" />
          {!reduce && (
            <>
              <motion.div aria-hidden="true" className="absolute inset-0 bg-black" style={{ maskImage: dark, WebkitMaskImage: dark }} />
              <motion.div
                aria-hidden="true"
                className="absolute h-[4vmax] w-[4vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,226,170,0.95),rgba(255,140,60,0.55)_35%,transparent_70%)]"
                style={{ left: `${DREAMER.bulb.x * 100}%`, top: `${DREAMER.bulb.y * 100}%`, opacity: bulb }}
              />
            </>
          )}
        </div>

        <motion.div
          className="container-page absolute inset-x-0 bottom-[7svh] text-white sm:top-[12svh] sm:bottom-auto"
          style={reduce ? undefined : { opacity: textOpacity, y: textY }}
        >
          <div className="max-w-[30rem] lg:max-w-[min(30rem,27vw)]">
            <p className="tag text-white/65">Where every film begins</p>
            <h2 id="dreamer-title" className="mt-4 text-[clamp(2.2rem,3.9vw,4.6rem)] leading-[0.98] font-medium tracking-[-0.045em] text-white">
              One desk. One lamp. One story that won&apos;t let you sleep.
            </h2>
            <p className="mt-5 text-[clamp(1rem,1.2vw,1.2rem)] leading-relaxed text-white/80">
              Every film you have loved began like this, with someone alone with an idea. Bring yours: a script, a pitch deck, a tune or a lyric.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
