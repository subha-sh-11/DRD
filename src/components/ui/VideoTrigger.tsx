"use client";

import type { ReactNode } from "react";
import { useVideo } from "@/components/providers/VideoProvider";

/** A button that plays one of the official videos over the page. */
export function VideoTrigger({ id, title, start, className, children }: { id: string; title: string; start?: number; className?: string; children: ReactNode }) {
  const play = useVideo();
  return (
    <button type="button" onClick={() => play({ id, title, start })} aria-label={`Play: ${title}`} className={className}>
      {children}
    </button>
  );
}
