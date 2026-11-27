import Image from "next/image";
import { PlayIcon } from "./Buttons";
import { VideoTrigger } from "./VideoTrigger";

/** A photograph from an event that plays the speech it shows, captioned like a credit. */
export function SpeechCard({ id, who, what, image, event, position }: { id: string; who: string; what: string; image: string; event: string; position?: string }) {
  return (
    <VideoTrigger id={id} title={`${who}: ${what} | ${event}`} className="group block w-full text-left">
      <span className="relative block aspect-[4/5] overflow-hidden bg-ink/10">
        <Image src={image} alt="" fill sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw" style={position ? { objectPosition: position } : undefined} className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
        <span className="absolute bottom-3 left-3 grid h-10 w-10 place-items-center rounded-full bg-white text-ink transition-colors duration-300 group-hover:bg-brand group-hover:text-white">
          <PlayIcon className="h-3 w-3 translate-x-px" />
        </span>
      </span>
      <span className="mt-4 block border-t border-ink pt-3 font-medium tracking-[-0.01em] text-ink">{who}</span>
      <span className="tag mt-1 block text-muted">{what}</span>
    </VideoTrigger>
  );
}
