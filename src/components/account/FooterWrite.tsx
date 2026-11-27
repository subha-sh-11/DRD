"use client";

import { usePathname } from "next/navigation";
import { useSession } from "@/components/account/SessionProvider";
import { MessageForm } from "@/components/account/MessageForm";
import { site } from "@/data/site";

/** Pages that already have a message form (the home page beside the poster, the account pages). */
const HAS_FORM = ["/", "/account", "/login", "/register"];

/**
 * The footer's "Write to us": anyone can type a message; members send it straight away, everyone
 * else is asked to log in or register first and it is sent once they are in.
 */
export function FooterWrite() {
  const pathname = usePathname();
  const { member } = useSession();
  if (HAS_FORM.includes(pathname)) return null;

  return (
    <div className="container-page" id="contact">
      <div className="grid gap-10 border-b border-line pt-14 pb-14 sm:pt-20 sm:pb-20 lg:grid-cols-[1.25fr_2fr] lg:gap-20">
      <div>
        <p className="h2 max-w-[13ch]">Write to us.</p>
        <p className="mt-5 max-w-sm leading-relaxed">
          Write to the Dil Raju Dreams team about your work or the film you want to make. Messages reach{" "}
          <a href={`mailto:${site.email}`} className="text-ink underline underline-offset-4 transition-colors duration-300 hover:text-brand">
            {site.email}
          </a>
          .
        </p>
      </div>
      <div>
        {member && (
          <p className="tag mb-6 text-muted">
            Writing as <span className="text-ink">{member.name}</span> · {member.email}
          </p>
        )}
        <MessageForm />
      </div>
      </div>
    </div>
  );
}
