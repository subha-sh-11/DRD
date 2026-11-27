import type { Metadata } from "next";
import Image from "next/image";
import { Button, TextLink } from "@/components/ui/Buttons";
import { Reveal } from "@/components/ui/motion";
import { RailHeading, Section } from "@/components/ui/Section";
import { allCrafts, featuredCrafts, goodToKnow, site } from "@/data/site";

export const metadata: Metadata = {
  title: "Crafts",
  description:
    "Writers, directors, cinematographers, music directors, lyricists, actors, editors, VFX artists, production designers and producers: the crafts you can register under at Dil Raju Dreams, and what to send.",
};

/** Registering on the site, step by step. */
const REGISTER = [
  { title: "Register", text: "Open Register and give your full name, your email and, if you like, a phone number." },
  { title: "Your craft", text: "Choose the craft you work in, from writing and directing to VFX and publicity design." },
  { title: "Accept the policy", text: "Agree to the Disclaimer & Confidentiality Policy." },
  { title: "Set a password", text: "Choose a password of at least 8 characters. You log in with your email and it." },
  { title: "Write to the team", text: "From your account, tell the team about your work and the film you want to make." },
];

export default function CraftsPage() {
  return (
    <>
      {/* The opening, on black: the title, then the main crafts lined up like a cast */}
      <section className="bg-film pt-36 pb-20 text-white/75 sm:pt-44 sm:pb-24" aria-labelledby="crafts-title">
        <div className="container-page">
          <Reveal>
            <p className="tag text-white/60">Crafts</p>
            <h1 id="crafts-title" className="h1 mt-5 max-w-[14ch] text-white">
              Every department of a film
            </h1>
          </Reveal>
          <Reveal delay={0.1} className="mt-8 grid gap-7 lg:mt-10 lg:grid-cols-2 lg:items-end lg:gap-16">
            <p className="max-w-xl text-[1.08rem] leading-relaxed text-white/80">
              Stories need writers and directors, and they also need people to shoot them, score them, edit them, design them and market them. Whatever your craft, you can register it.
            </p>
            <div className="flex flex-wrap gap-3 lg:justify-self-end">
              <Button href={site.account.register}>Register</Button>
            </div>
          </Reveal>

          <h2 className="sr-only">The main crafts, and what to send</h2>
          <ul className="mt-16 grid grid-cols-2 gap-x-4 gap-y-10 sm:mt-20 md:grid-cols-3 lg:grid-cols-6 lg:gap-x-5">
            {featuredCrafts.map((c, i) => (
              <Reveal as="li" key={c.key} delay={i * 0.05}>
                <div className="relative aspect-[4/5] overflow-hidden bg-white/5">
                  {c.image && <Image src={c.image} alt="" fill sizes="(min-width: 1024px) 230px, (min-width: 768px) 33vw, 46vw" className="object-cover" />}
                </div>
                {c.credit && <p className="mt-2 text-[0.78rem] leading-snug text-white/50">{c.credit}</p>}
                <h3 className="mt-4 border-t border-white/70 pt-3 text-[1.1rem] leading-tight font-medium tracking-[-0.02em] text-white">{c.name}</h3>
                <p className="mt-2 text-[0.92rem] leading-relaxed text-white/65">{c.ask}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <Section tone="soft" labelledBy="all-title">
        <RailHeading id="all-title" title={`All ${allCrafts.length} crafts`} text="These are the crafts you can choose when you register. If yours isn't listed, choose Other." />
        <Reveal delay={0.1}>
          <ol className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
            {allCrafts.map((c, i) => (
              <li key={c} className="flex items-baseline gap-5 border-b border-line py-4">
                <span className="tag w-6 text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[1.15rem] tracking-[-0.015em] text-ink">{c}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      </Section>

      <Section labelledBy="register-title">
        <RailHeading id="register-title" title="How to register" text="Registering takes a minute: your name, email and craft, and a password. Then you can write to the team." link={{ href: site.account.register, label: "Register" }} />
        <ol className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-5 lg:gap-0">
          {REGISTER.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 0.05} className="border-line lg:border-l lg:px-7 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0">
              <span className="tag text-muted tabular-nums">Step {String(i + 1).padStart(2, "0")}</span>
              <h3 className="h3 mt-4">{s.title}</h3>
              <p className="mt-3 text-[0.97rem] leading-relaxed">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section tone="soft" labelledBy="know-title">
        <RailHeading id="know-title" title="Good to know" text="The gist of the Disclaimer & Confidentiality Policy you accept when you register." />
        <Reveal delay={0.1} className="mt-10 lg:mt-14">
          <ul className="grid gap-x-10 sm:grid-cols-2">
            {goodToKnow.map((g, i) => (
              <li key={g} className="flex gap-5 border-b border-line py-5 leading-relaxed text-ink">
                <span className="tag w-6 shrink-0 pt-1 text-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                {g}
              </li>
            ))}
          </ul>
          <TextLink href={site.portal.terms} className="mt-8 text-ink">
            Read the full policy
          </TextLink>
        </Reveal>
      </Section>
    </>
  );
}
