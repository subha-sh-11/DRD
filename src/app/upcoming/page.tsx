import type { Metadata } from "next";
import Image from "next/image";
import { buttonClass, PlayIcon } from "@/components/ui/Buttons";
import { SpeechCard } from "@/components/ui/Cards";
import { Reveal } from "@/components/ui/motion";
import { RailHeading, Section } from "@/components/ui/Section";
import { VideoTrigger } from "@/components/ui/VideoTrigger";
import { markandeya as m } from "@/data/markandeya";

export const metadata: Metadata = {
  title: "Upcoming: Markandeya",
  description: `Markandeya, the first film from Dil Raju Dreams: a mythological thriller starring Vikranth, directed by Sistla VMK. Title glimpse released ${m.glimpseDate}.`,
  openGraph: { images: [{ url: m.frames.shiva, width: 1920, height: 800 }] },
};

const STILLS = [
  { src: m.frames.moon, alt: "A full moon over a dark hill" },
  { src: m.frames.fires, alt: "Fires burning across a field of the fallen" },
  { src: m.frames.torch, alt: "Holding a torch in a carved cave" },
  { src: m.frames.horse, alt: "A riderless horse in a red dust storm" },
  { src: m.frames.trident, alt: "Lord Shiva's hand on the trident" },
  { src: m.frames.awake, alt: "Markandeya, awake among the dead" },
];

const DETAILS = [
  { term: "Banner", value: `Dil Raju Dreams · ${m.label}` },
  { term: "Genre", value: m.genre },
  { term: "Starring", value: m.lead.name },
  { term: "Director", value: m.credits[0].name },
  { term: "Title glimpse", value: m.glimpseDate },
  { term: "Status", value: m.status },
  { term: "Release", value: m.planned },
];

/** Upcoming: the films on their way from Dil Raju Dreams. For now, the first: Markandeya. */
export default function UpcomingPage() {
  return (
    <>
      {/* The key art: the frame edge to edge, with the film's own title lettering */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-film text-white" aria-labelledby="film-title">
        <Image src={m.frames.shiva} alt="Lord Shiva on a mountain peak at dusk, from the Markandeya title glimpse" fill preload sizes="100vw" className="-z-20 object-cover object-[64%_50%]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0)_24%,rgba(0,0,0,0)_45%,rgba(0,0,0,0.85)_100%)]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,0.45)_0%,rgba(0,0,0,0)_60%)]" />
        <div className="container-page w-full pt-40 pb-14 sm:pb-20">
          <Reveal>
            <p className="tag text-white/80">
              Upcoming · Our first film · {m.label} · {m.status}
            </p>
            <h1 id="film-title" className="mt-6">
              <span className="sr-only">{m.title}</span>
              <Image src="/images/markandeya/title.png" alt="" width={1351} height={407} sizes="(min-width: 768px) 760px, 88vw" preload className="h-auto w-[min(88vw,760px)]" />
            </h1>
          </Reveal>
          <Reveal delay={0.1} className="mt-8 grid gap-7 lg:mt-10 lg:grid-cols-2 lg:items-end lg:gap-16">
            <p className="max-w-xl text-[1.08rem] leading-relaxed text-white/85">
              A {m.genre.toLowerCase()} starring {m.lead.name}, directed by newcomer {m.credits[0].name}. The first film from Dil Raju Dreams, planned for {m.planned.replace(" (planned)", "")}.
            </p>
            <div className="lg:justify-self-end">
              <VideoTrigger id={m.glimpse} title="Markandeya Title Glimpse | Dil Raju Dreams" className={buttonClass("light")}>
                <PlayIcon className="h-3 w-3" /> Watch the title glimpse
              </VideoTrigger>
            </div>
          </Reveal>
        </div>
      </section>

      {/* About the film */}
      <Section labelledBy="about-film-title">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
          <Reveal>
            <h2 id="about-film-title" className="sr-only">
              The story so far
            </h2>
            <p className="statement text-[clamp(1.5rem,2.6vw,2.4rem)] leading-[1.2]">{m.logline}</p>
            <p className="mt-8 max-w-2xl leading-relaxed">{m.about}</p>
            <p className="mt-4 max-w-2xl leading-relaxed">
              {m.lead.name} is {m.lead.note.charAt(0).toLowerCase() + m.lead.note.slice(1)}. The release is planned for {m.planned.replace(" (planned)", "")}.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <dl className="border-t border-ink">
              {DETAILS.map((d) => (
                <div key={d.term} className="grid grid-cols-[8.5rem_1fr] gap-4 border-b border-line py-4">
                  <dt className="tag pt-0.5 text-muted">{d.term}</dt>
                  <dd className="text-[0.98rem] text-ink">{d.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </Section>

      {/* Stills */}
      <Section tone="dark" labelledBy="stills-title">
        <RailHeading dark id="stills-title" title="From the title glimpse" text={`Frames from the title glimpse, released on ${m.glimpseDate}.`} />
        <div className="mt-10 grid gap-2 sm:grid-cols-2 lg:mt-14">
          {STILLS.map((s, i) => (
            <Reveal key={s.src} delay={(i % 2) * 0.06}>
              <div className="relative aspect-[2.4/1] overflow-hidden bg-white/5">
                <Image src={s.src} alt={s.alt} fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* Credits */}
      <Section labelledBy="credits-title">
        <RailHeading id="credits-title" title="Credits" text="As they appear on the closing card of the title glimpse." />
        <dl className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {[{ role: m.lead.role, name: m.lead.name }, ...m.credits].map((c) => (
            <div key={c.role} className="border-b border-line py-5">
              <dt className="tag text-muted">{c.role}</dt>
              <dd className="mt-2 text-[1.3rem] tracking-[-0.025em] text-ink">{c.name}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* The event */}
      <Section tone="soft" labelledBy="event-title">
        <RailHeading id="event-title" title={`Title glimpse launch, ${m.glimpseDate}`} text="The team spoke at the launch of the title glimpse in Hyderabad. Watch their speeches." />
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:mt-14 lg:grid-cols-5 lg:gap-x-5">
          {m.event.map((e, i) => (
            <Reveal key={e.id} delay={i * 0.04}>
              <SpeechCard id={e.id} who={e.who} what={e.what} image={e.image} position={"position" in e ? e.position : undefined} event="Markandeya title glimpse launch" />
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
