import Image from "next/image";
import { PlayIcon } from "@/components/ui/Buttons";
import { Reveal } from "@/components/ui/motion";
import { VideoTrigger } from "@/components/ui/VideoTrigger";
import { family, launchpad, progress, quotes } from "@/data/site";

/** Dil Raju, billed large beside his portrait: who he is, and why Dil Raju Dreams. */
export function Founder() {
  const q = quotes.chance;
  const svc = family[0];
  const firsts = launchpad.slice(0, 4).map((l) => l.director);
  return (
    <section className="section-y" aria-labelledby="founder-title">
      <div className="container-page">
        <div className="grid gap-10 border-t border-ink pt-6 sm:pt-8 lg:grid-cols-[5fr_7fr] lg:gap-16">
          <Reveal as="figure" className="w-full max-w-[560px] max-lg:order-2">
            <div className="relative aspect-[4/5] max-h-[80svh] max-w-[30rem] overflow-hidden bg-soft lg:max-h-none lg:max-w-none">
              <Image src="/images/dil-raju/founder-launch.jpg" alt="Dil Raju on stage at the launch of Dil Raju Dreams, June 2025" fill sizes="(min-width: 1024px) 560px, 92vw" className="object-cover object-[50%_30%]" />
            </div>
          </Reveal>

          <Reveal delay={0.08} className="flex flex-col">
            <p className="tag text-muted">From the founder · Producer since 2003</p>
            <h2 id="founder-title" className="display mt-4 text-[clamp(3.4rem,9vw,9.6rem)]">
              Dil Raju
            </h2>
            <p className="statement mt-10 text-[clamp(1.4rem,2.2vw,2.05rem)] leading-[1.26] sm:mt-14">
              He began in film distribution in 1999, and since {svc.since} his banner, {svc.name}, has given first films to directors like {firsts.slice(0, -1).join(", ")} and {firsts.at(-1)}.{" "}
              <span className="text-muted">Dil Raju Dreams opens that door to everyone with a story to tell.</span>
            </p>
            <blockquote className="mt-9 mb-12 border-l-2 border-brand pl-5">
              <p className="text-[clamp(1.05rem,1.3vw,1.3rem)] leading-relaxed text-ink">&ldquo;{q.text}&rdquo;</p>
              <footer className="tag mt-3 text-muted">
                <span className="text-ink">{q.by}</span> · {q.at}
              </footer>
            </blockquote>
            <div className="grid gap-6 border-t border-line pt-7 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-10 lg:mt-auto">
              <VideoTrigger id="I1TemvRaLC0" start={84} title="Dil Raju at the Markandeya title glimpse launch" className="group tag inline-flex items-center gap-4 text-ink">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-brand text-white transition-colors duration-300 group-hover:bg-brand-dark">
                  <PlayIcon className="h-3 w-3 translate-x-px" />
                </span>
                Watch him on stage
              </VideoTrigger>
              <p className="max-w-md text-[0.95rem] leading-relaxed text-muted">
                By {progress.when}, {progress.ideas} story ideas had come in, {progress.heard} had been heard and {progress.developing} were in development.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
