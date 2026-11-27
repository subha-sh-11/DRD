import Image from "next/image";
import { Arrow } from "@/components/ui/Buttons";
import { Reveal } from "@/components/ui/motion";
import { RailHeading } from "@/components/ui/Section";
import { launchpad, site } from "@/data/site";

/** A shelf of first films Dil Raju produced, ending in an open space for the next one. */
export function FirstFilms() {
  return (
    <section className="section-y" aria-labelledby="first-films-title">
      <div className="container-page">
        <RailHeading
          id="first-films-title"
          title="Directors Dil Raju introduced"
          text="Before Dil Raju Dreams, his banners gave each of these directors their first film. The next place on the shelf is open."
        />

        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-4 lg:mt-14 lg:grid-cols-7 lg:gap-x-5">
          {launchpad.map((l, i) => (
            <Reveal as="li" key={l.director} delay={i * 0.04}>
              <div className="relative aspect-[2/3] overflow-hidden bg-soft">
                <Image src={l.poster} alt={`${l.film} poster`} fill sizes="(min-width: 1024px) 200px, (min-width: 640px) 25vw, 46vw" className="object-cover" />
              </div>
              <p className="mt-4 flex items-baseline justify-between gap-2 border-t border-ink pt-3">
                <span className="font-medium tracking-[-0.01em] text-ink">{l.film}</span>
                <span className="tag text-muted tabular-nums">{l.year}</span>
              </p>
              <p className="mt-0.5 text-[0.9rem] text-muted">{l.director}</p>
            </Reveal>
          ))}
          <Reveal as="li" delay={launchpad.length * 0.04}>
            <a
              href={site.account.register}
              className="group flex aspect-[2/3] flex-col justify-between bg-ink p-4 text-white transition-colors duration-300 hover:bg-brand sm:p-5"
            >
              <span className="tag text-white/60 group-hover:text-white/80">Next</span>
              <span>
                <span className="block text-[1.55rem] leading-[1.02] font-medium tracking-[-0.04em]">Your first film</span>
                <span className="tag mt-4 inline-flex items-center gap-2">
                  Register <Arrow className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </span>
            </a>
            <p className="mt-4 flex items-baseline justify-between gap-2 border-t border-ink pt-3">
              <span className="font-medium tracking-[-0.01em] text-ink">You</span>
            </p>
            <p className="mt-0.5 text-[0.9rem] text-muted">Register to begin</p>
          </Reveal>
        </ul>
      </div>
    </section>
  );
}
