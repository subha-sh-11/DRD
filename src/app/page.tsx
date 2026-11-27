import { HeroSequence } from "@/components/home/HeroSequence";
import { Founder } from "@/components/home/Founder";
import { FirstFilms } from "@/components/home/FirstFilms";
import { DreamerChapter } from "@/components/home/DreamerChapter";
import { PosterCall } from "@/components/home/PosterCall";

export default function HomePage() {
  return (
    <>
      <HeroSequence />

      {/* Where every film begins: the lamp switches on */}
      <DreamerChapter />

      <Founder />
      <FirstFilms />

      {/* The closing call: the poster unrolls */}
      <PosterCall />
    </>
  );
}
