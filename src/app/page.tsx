import { HeroSequence } from "@/components/home/HeroSequence";
import { Founder } from "@/components/home/Founder";
import { FirstFilms } from "@/components/home/FirstFilms";
import { DreamerChapter } from "@/components/home/DreamerChapter";
import { PosterCall } from "@/components/home/PosterCall";

export default function HomePage() {
  return (
    <>
      <HeroSequence />

      {/* Where every film begins: the lamp switches on (tablets and computers only; not on phones, either way up) */}
      <div className="max-md:hidden flat:hidden">
        <DreamerChapter />
      </div>

      <Founder />

      {/* Directors Dil Raju introduced (tablets and computers only; not on phones, either way up) */}
      <div className="max-md:hidden flat:hidden">
        <FirstFilms />
      </div>

      {/* The closing call: the poster unrolls */}
      <PosterCall />
    </>
  );
}
