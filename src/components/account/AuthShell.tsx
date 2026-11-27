import type { ReactNode } from "react";

/** The account pages' frame: a big title and a line on the left (and anything `aside` under them), the form on the right. */
export function AuthShell({ kicker, title, text, aside, children }: { kicker: string; title: string; text: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="bg-page pt-[calc(72px+9svh)] pb-[12svh]" aria-labelledby="auth-title">
      <div className="container-page">
        <div className="grid gap-12 border-t border-ink pt-8 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
          <div>
            <p className="tag text-muted">{kicker}</p>
            <h1 id="auth-title" className="display mt-4 text-[clamp(3rem,7vw,7.4rem)]">
              {title}
            </h1>
            <div className="mt-6 max-w-md text-[1.1rem] leading-relaxed">{text}</div>
            {aside}
          </div>
          <div className="lg:pt-4">{children}</div>
        </div>
      </div>
    </section>
  );
}
