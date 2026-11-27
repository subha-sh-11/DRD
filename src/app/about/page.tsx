import type { Metadata } from "next";
import Image from "next/image";
import { PlayIcon } from "@/components/ui/Buttons";
import { Reveal } from "@/components/ui/motion";
import { PageHero, RailHeading, Section } from "@/components/ui/Section";
import { VideoTrigger } from "@/components/ui/VideoTrigger";
import { family, launch, quotes, timeline, withTheStars } from "@/data/site";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "Why producer Dil Raju started Dil Raju Dreams, how it opened on 28 June 2025, the team that reads every submission, and the road to its first film, Markandeya.",
};

const TEAM = [
  { name: "Dil Raju", role: "Founder", text: "Producer and distributor for more than two decades: Sri Venkateswara Creations since 2003, film distribution since 1999.", image: "/images/bw/dil-raju/portrait-2024.jpg", position: "50% 20%" },
  { name: "Sirish", role: "Producer", text: "Dil Raju's brother and long-time producing partner, who launched the platform with him.", image: "/images/bw/launch/sirish.jpg", position: "45% 30%" },
  { name: "The review team", role: `${launch.team} young filmmakers`, text: "A team with a strong technical grounding, and a dedicated CEO, who read the submissions and mentor the people they shortlist.", image: "/images/bw/launch/aspirants.jpg", position: "50% 50%" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        tag="Our story"
        title="Why Dil Raju Dreams exists"
        intro="Dil Raju has produced films for more than twenty years and distributed them for longer. With his banners focused on big productions, he started Dil Raju Dreams as a separate door for new talent."
        image="/images/bw/launch/stage.jpg"
        alt="The stage at the launch of Dil Raju Dreams in Hyderabad"
        position="50% 40%"
      />

      <Section labelledBy="why-title">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
          <Reveal>
            <h2 id="why-title" className="sr-only">
              Why
            </h2>
            <blockquote>
              <p className="statement">&ldquo;{quotes.chance.text}&rdquo;</p>
              <footer className="tag mt-8 text-muted">
                <span className="text-ink">{quotes.chance.by}</span> · {quotes.chance.at}
              </footer>
            </blockquote>
          </Reveal>
          <Reveal delay={0.1} className="space-y-4 border-t border-ink pt-6 leading-relaxed">
            <p>
              As Sri Venkateswara Creations took on larger films, and Harshith Reddy and Hanshitha Reddy took Dil Raju Productions towards bigger budgets too, there was less room for newcomers. Dil Raju Dreams was set up as a parallel platform for them.
            </p>
            <p>
              Anyone who wants to make films registers on the website and sends in their work. A team of {launch.team} reads every submission and passes the shortlist to Dil Raju&rsquo;s team. Ideas that move forward go through several stages, with mentoring at each one, and the chosen projects are made under the Dil Raju Dreams banner.
            </p>
            <p>
              There is a path for would-be producers as well. &ldquo;{quotes.producers.text}&rdquo; Dil Raju said in October 2025.
            </p>
          </Reveal>
        </div>
      </Section>

      <Section tone="soft" labelledBy="timeline-title">
        <RailHeading id="timeline-title" title="From the announcement to the first film" text="Nine months, from a press meet in Hyderabad to the title glimpse of the first film." />
        <ol className="mt-10 divide-y divide-line border-b border-line lg:mt-14">
          {timeline.map((t, i) => (
            <Reveal as="li" key={t.title} delay={i * 0.04} className="grid items-center gap-5 py-8 md:grid-cols-[12rem_1fr_18rem] md:gap-10">
              <p className="tag text-muted">{t.date}</p>
              <div>
                <h3 className="h3 text-[1.55rem] tracking-[-0.03em]">{t.title}</h3>
                <p className="mt-2 max-w-xl leading-relaxed">{t.text}</p>
              </div>
              <div className="relative aspect-video overflow-hidden bg-ink/10">
                <Image src={t.image} alt="" fill sizes="(min-width: 768px) 288px, 100vw" className="object-cover" />
                {"video" in t && t.video && (
                  <VideoTrigger id={t.video} title={`${t.title} | Dil Raju Dreams`} className="group absolute inset-0 grid place-items-center bg-black/15 transition-colors duration-300 hover:bg-black/0">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-white text-ink transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
                      <PlayIcon className="h-3 w-3 translate-x-px" />
                    </span>
                  </VideoTrigger>
                )}
              </div>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section labelledBy="team-title">
        <RailHeading id="team-title" title="The people behind it" text="A producer with three decades in Telugu cinema, his long-time partner, and a young team that reads every entry." />
        <div className="mt-10 grid gap-12 md:grid-cols-3 md:gap-6 lg:mt-14">
          {TEAM.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.06}>
              <div className="relative aspect-[4/5] overflow-hidden bg-soft">
                <Image src={p.image} alt={p.name} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" style={{ objectPosition: p.position }} />
              </div>
              <p className="mt-4 flex items-baseline justify-between gap-3 border-t border-ink pt-3">
                <span className="text-[1.3rem] font-medium tracking-[-0.03em] text-ink">{p.name}</span>
                <span className="tag text-muted">{p.role}</span>
              </p>
              <p className="mt-2 text-[0.97rem] leading-relaxed">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="dark" labelledBy="family-title">
        <RailHeading dark id="family-title" title="Dil Raju's banners" text="Dil Raju Dreams is the youngest of his three banners, and the one built for newcomers." />
        <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-6 lg:mt-14">
          {family.map((f, i) => (
            <Reveal key={f.name} delay={i * 0.06} className="border-t border-white/20 pt-6">
              <p className="tag text-white/50">Since {f.since}</p>
              <h3 className="mt-4 text-[clamp(1.6rem,2.4vw,2.1rem)] leading-[1.05] tracking-[-0.035em] text-white">{f.name}</h3>
              <p className="mt-4 text-[0.97rem] leading-relaxed">{f.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section labelledBy="gallery-title">
        <RailHeading id="gallery-title" title="Three decades in Telugu cinema" text="Dil Raju with the stars and filmmakers he has worked with." />
        <div className="mt-10 grid grid-cols-2 gap-2 md:grid-cols-3 lg:mt-14 lg:grid-cols-4">
          {withTheStars.slice(0, 12).map((src, i) => (
            <Reveal key={src} delay={(i % 4) * 0.04}>
              <div className="relative aspect-[3/2] overflow-hidden bg-soft">
                <Image src={src} alt="Dil Raju with a star he has worked with" fill sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw" className="object-cover" />
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
