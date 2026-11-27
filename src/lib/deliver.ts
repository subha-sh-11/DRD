import { site } from "@/data/site";
import { fileSize, type Attached } from "@/lib/uploads";

/*
 * Emails a member's message to the team's inbox (site.inbox), from the browser, through a
 * form-to-email service:
 *  - FormSubmit (formsubmit.co), which needs no key: the very first message sends the inbox an
 *    "Activate Form" email, and once that link is clicked every message is delivered;
 *  - or Web3Forms (web3forms.com), when NEXT_PUBLIC_WEB3FORMS_KEY is set (.env.local and the
 *    host's environment settings). Its key belongs to the inbox and is public by design.
 * The member's email is sent as the reply-to address, so replying reaches them. Attached files go
 * as links (they are kept in the site's file storage, and on the member's profile page).
 * Every message is also saved on the site (the messages table), whatever happens here.
 */

const KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;

export type Delivery = "sent" | "setup" | "error";

export async function deliver({ files, ...rest }: { name: string; email: string; phone: string; craft: string; message: string; files: Attached[] }): Promise<Delivery> {
  const subject = `Dil Raju Dreams website: a message from ${rest.name}`;
  const fields = {
    ...rest,
    ...(files.length > 0 && {
      files: files.map((f) => `${f.name} (${fileSize(f.size)}): ${new URL(f.url, window.location.origin).href}`).join("\n"),
    }),
  };
  try {
    if (KEY) {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: KEY, subject, from_name: "Dil Raju Dreams website", ...fields }),
      });
      const json = (await res.json()) as { success?: boolean };
      return json.success ? "sent" : "error";
    }
    const res = await fetch(`https://formsubmit.co/ajax/${site.inbox}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...fields, _subject: subject, _template: "table", _captcha: "false" }),
    });
    const json = (await res.json()) as { success?: string | boolean; message?: string };
    if (json.success === true || json.success === "true") return "sent";
    return /activat/i.test(json.message ?? "") ? "setup" : "error";
  } catch {
    return "error";
  }
}
