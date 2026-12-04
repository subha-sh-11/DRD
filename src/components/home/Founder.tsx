import Image from "next/image";
import { Arrow, PlayIcon } from "@/components/ui/Buttons";
import { Reveal } from "@/components/ui/motion";
import { VideoTrigger } from "@/components/ui/VideoTrigger";
import { family, launchpad, progress, quotes } from "@/data/site";

const PHOTO = { src: "/images/dil-raju/founder-launch.jpg", alt: "Dil Raju on stage at the launch of Dil Raju Dreams, June 2025" };
const VIDEO = { id: "I1TemvRaLC0", start: 84, title: "Dil Raju at the Markandeya title glimpse launch" };

/**
 * Dil Raju. On tablets and computers, billed large beside his portrait. On phones, a poster: his
 * photo across the whole screen with his name over it, then the story, his words and the video.
 */
export function Founder() {
  const q = quotes.chance;
  const svc = family[0];
  const firsts = launchpad.slice(0, 4).map((l) => l.director);
  const firstsText = `${firsts.slice(0, -1).join(", ")} and ${firsts.at(-1)}`;
  const progressText = `By ${progress.when}, ${progress.ideas} story ideas had come in, ${progress.heard} had been heard and ${progress.developing} were in development.`;

  return (
    <section className="section-y max-md:pt-0" aria-label="Dil Raju, the founder">
      {/* Phones: the poster */}
      <div className="md:hidden">
        <div className="relative aspect-[4/5] max-h-[88svh] w-full overflow-hidden bg-film">
          <Image src={PHOTO.src} alt={PHOTO.alt} fill sizes="100vw" className="object-cover object-[50%_22%]" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
          <div className="container-page absolute inset-x-0 bottom-0 pb-7">
            <p className="tag text-white/80">From the founder · Producer since {svc.since}</p>
            <h2 className="mt-3 text-[clamp(4rem,19vw,6rem)] leading-[0.82] font-medium tracking-[-0.06em] text-white">Dil Raju</h2>
          </div>
        </div>

        <div className="container-page pt-9">
          <Reveal>
            <p className="text-[1.3rem] leading-[1.32] tracking-[-0.015em] text-ink">
              In film since 1999. Since {svc.since}, his banner {svc.name} has given first films to {firstsText}.{" "}
              <span className="text-muted">Dil Raju Dreams opens that door to everyone with a story to tell.</span>
            </p>
          </Reveal>
          <Reveal delay={0.06}>
            <blockquote className="mt-8 border-l-2 border-brand pl-4">
              <p className="text-[1.05rem] leading-relaxed text-ink">&ldquo;{q.text}&rdquo;</p>
              <footer className="tag mt-3 text-muted">
                <span className="text-ink">{q.by}</span> · {q.at}
              </footer>
            </blockquote>
          </Reveal>
          <Reveal delay={0.1}>
            <VideoTrigger id={VIDEO.id} start={VIDEO.start} title={VIDEO.title} className="group mt-9 flex h-16 w-full items-center gap-4 bg-ink pr-5 pl-2 text-left text-white">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand transition-colors duration-300 group-active:bg-brand-dark">
                <PlayIcon className="h-3 w-3 translate-x-px" />
              </span>
              <span className="tag flex-1 text-[0.85rem]">Watch him on stage</span>
              <Arrow className="h-4 w-4" />
            </VideoTrigger>
            <p className="mt-4 text-[0.92rem] leading-relaxed text-muted">{progressText}</p>
          </Reveal>
        </div>
      </div>

      {/* Tablets and computers */}
      <div className="container-page max-md:hidden">
        <div className="grid gap-10 border-t border-ink pt-6 sm:pt-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <Reveal as="figure" className="w-full max-w-[560px] max-lg:order-2">
            <div className="relative aspect-[4/5] max-h-[80svh] max-w-[30rem] overflow-hidden bg-soft lg:max-h-none lg:max-w-none">
              <Image src={PHOTO.src} alt={PHOTO.alt} fill sizes="(min-width: 1024px) 560px, 92vw" className="object-cover object-[50%_30%]" />
            </div>
          </Reveal>

          <Reveal delay={0.08} className="flex flex-col">
            <p className="tag text-muted">From the founder · Producer since {svc.since}</p>
            <h2 className="display mt-4 text-[clamp(3.4rem,9vw,9.6rem)]">Dil Raju</h2>
            <p className="statement mt-10 text-[clamp(1.4rem,2.2vw,2.05rem)] leading-[1.26] sm:mt-14">
              He began in film distribution in 1999, and since {svc.since} his banner, {svc.name}, has given first films to directors like {firstsText}.{" "}
              <span className="text-muted">Dil Raju Dreams opens that door to everyone with a story to tell.</span>
            </p>
            <blockquote className="mt-9 mb-12 border-l-2 border-brand pl-5">
              <p className="text-[clamp(1.05rem,1.3vw,1.3rem)] leading-relaxed text-ink">&ldquo;{q.text}&rdquo;</p>
              <footer className="tag mt-3 text-muted">
                <span className="text-ink">{q.by}</span> · {q.at}
              </footer>
            </blockquote>
            <div className="grid gap-6 border-t border-line pt-7 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-10 lg:mt-auto">
              <VideoTrigger id={VIDEO.id} start={VIDEO.start} title={VIDEO.title} className="group tag inline-flex items-center gap-4 text-ink">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-brand text-white transition-colors duration-300 group-hover:bg-brand-dark">
                  <PlayIcon className="h-3 w-3 translate-x-px" />
                </span>
                Watch him on stage
              </VideoTrigger>
              <p className="max-w-md text-[0.95rem] leading-relaxed text-muted">{progressText}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
