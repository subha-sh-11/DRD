"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { CRAFT_SELECT } from "@/components/account/fields";
import { CREW } from "@/data/crew-stencil";
import { cn } from "@/lib/utils";

type Figure = keyof typeof CREW.figures;
/** Left to right: what each does and the craft (one of allCrafts) they register under, with where their name shows (photo pixels). */
const CAST: { id: Figure; job?: string; craft?: string; at?: [number, number] }[] = [
  { id: "clapper", job: "Assistant director", craft: "Writer & Director", at: [82, 92] },
  { id: "crouch" },
  { id: "sound", job: "Sound", craft: "Other", at: [160, 16] },
  { id: "camera", job: "Cinematographer", craft: "Cinematographer", at: [300, 98] },
  { id: "director", job: "Director", craft: "Writer & Director", at: [418, 84] },
  { id: "lighting", job: "Lighting", craft: "Other", at: [506, 22] },
  { id: "dolly", job: "Camera operator", craft: "Cinematographer", at: [636, 82] },
];

const W = 724;
const H = 258;

/*
 * "Pick your place in the crew": the film crew stencil (traced from a painted board) standing on a
 * line beside the Register form. The line draws itself and the crew are sprayed on one by one;
 * pointing at someone turns them orange and names their job, and picking them fills in the
 * form's craft. Changing the craft in the form moves the pick to whoever does that job.
 */
export function CrewPicker() {
  const reduce = useReducedMotion();
  const [craft, setCraft] = useState("");
  const [picked, setPicked] = useState<Figure | null>(null);

  // Follow the form's craft (whatever it starts as, e.g. from ?craft=, and any change made by hand)
  useEffect(() => {
    const select = document.getElementById(CRAFT_SELECT) as HTMLSelectElement | null;
    if (!select) return;
    const follow = () => setCraft(select.value);
    follow();
    select.addEventListener("change", follow);
    return () => select.removeEventListener("change", follow);
  }, []);

  // Who is lit: the one picked, while their craft is still the form's; otherwise the first who does that craft
  const lit = picked && CAST.find((c) => c.id === picked)?.craft === craft ? picked : (CAST.find((c) => c.craft && c.craft === craft)?.id ?? null);
  const litJob = CAST.find((c) => c.id === lit)?.job;

  function pick(c: (typeof CAST)[number]) {
    if (!c.craft) return;
    setPicked(c.id);
    const select = document.getElementById(CRAFT_SELECT) as HTMLSelectElement | null;
    if (!select) return;
    select.value = c.craft;
    select.dispatchEvent(new Event("change", { bubbles: true }));
    select.animate([{ borderColor: "var(--color-brand)", color: "var(--color-brand)" }, {}], { duration: 1400, easing: "ease-out" });
  }

  return (
    <figure className="mt-12 lg:mt-16">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full overflow-visible text-ink" role="group" aria-label="The crew of a film: pick yours to fill in your craft">
        {/* The ground they stand on */}
        <motion.line
          x1="0"
          x2={W}
          y1={CREW.ground}
          y2={CREW.ground}
          stroke="currentColor"
          strokeWidth="1.4"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1] }}
        />

        {CAST.map((c, i) => {
          const f = CREW.figures[c.id];
          const isLit = lit === c.id;
          const can = Boolean(c.craft);
          return (
            <g
              key={c.id}
              role={can ? "button" : undefined}
              tabIndex={can ? 0 : undefined}
              aria-label={can ? `${c.job}: register under ${c.craft}` : undefined}
              aria-pressed={can ? isLit : undefined}
              onClick={() => pick(c)}
              onKeyDown={(e: KeyboardEvent<SVGGElement>) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  pick(c);
                }
              }}
              className={cn(
                "group/fig outline-none transition-colors duration-300",
                can && "cursor-pointer hover:text-brand focus-visible:text-brand",
                isLit && "text-brand",
              )}
            >
              <motion.g
                initial={reduce ? false : { opacity: 0, filter: "blur(6px)", y: -8 }}
                animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
                transition={{ delay: 0.5 + i * 0.13, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* (the clear outline widens what can be pointed at across the stencil's thin gaps) */}
                <path d={f.d} fillRule="evenodd" fill="currentColor" stroke="transparent" strokeWidth={can ? 12 : 0} strokeLinejoin="round" />
              </motion.g>
              {c.job && c.at && (
                <text
                  aria-hidden="true"
                  x={c.at[0]}
                  y={c.at[1]}
                  textAnchor="middle"
                  fill="var(--color-brand)"
                  className={cn(
                    "pointer-events-none hidden transition-opacity duration-300 sm:block",
                    isLit ? "opacity-100" : "opacity-0 group-hover/fig:opacity-100 group-focus-visible/fig:opacity-100",
                  )}
                  style={{ font: "500 14px var(--font-jost), sans-serif", letterSpacing: "0.12em", textTransform: "uppercase" }}
                >
                  {c.job}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="tag text-muted">Pick your place in the crew</span>
        <span aria-live="polite" className="tag">
          {litJob ? (
            <>
              You: <span className="text-brand">{litJob}</span>
            </>
          ) : (
            <span className="text-muted">Or choose your craft in the form</span>
          )}
        </span>
      </figcaption>
    </figure>
  );
}
