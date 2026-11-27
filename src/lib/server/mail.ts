import { site } from "@/data/site";
import { fileSize, type Attached } from "@/lib/uploads";

/*
 * Emails a member's message to the team's inbox (site.inbox) from the server, through Resend
 * (resend.com), when RESEND_API_KEY is set (in Vercel: Settings → Environment Variables).
 * No activation click, and the inbox's address never reaches the browser.
 *  - Until a domain is verified in Resend, it sends from Resend's own address (onboarding@resend.dev),
 *    and Resend only delivers to the address the Resend account was made with.
 *  - Once a domain is verified, set MAIL_FROM, e.g. "Dil Raju Dreams <website@dilrajudreams.com>".
 * Without a key, the browser emails it through FormSubmit instead (src/lib/deliver.ts).
 */

export const mailReady = () => Boolean(process.env.RESEND_API_KEY);

type Mail = { name: string; email: string; phone: string; craft: string; message: string; files: Attached[] };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Sends it; says whether it went. `origin` makes links to files kept on this site absolute. */
export async function emailTeam(m: Mail, origin: string): Promise<"sent" | "error"> {
  const files = m.files.map((f) => ({ ...f, href: new URL(f.url, origin).href }));
  const rows: [string, string][] = [
    ["Name", m.name],
    ["Email", m.email],
    ["Phone", m.phone],
    ["Craft", m.craft],
  ];
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#0f0d0b;line-height:1.5">
      <p style="margin:0 0 16px">A new message from the Dil Raju Dreams website.</p>
      <table cellpadding="6" style="border-collapse:collapse;margin-bottom:16px">
        ${rows.map(([k, v]) => `<tr><td style="color:#6b6560;padding-right:18px">${k}</td><td>${esc(v)}</td></tr>`).join("")}
      </table>
      <p style="white-space:pre-line;border-left:3px solid #d9631a;padding-left:12px;margin:0 0 16px">${esc(m.message)}</p>
      ${
        files.length
          ? `<p style="margin:0 0 6px;color:#6b6560">Attached files</p><ul style="margin:0;padding-left:18px">${files
              .map((f) => `<li><a href="${esc(f.href)}">${esc(f.name)}</a> (${fileSize(f.size)})</li>`)
              .join("")}</ul>`
          : ""
      }
      <p style="margin-top:20px;color:#6b6560;font-size:13px">Reply to this email to answer ${esc(m.name)} directly.</p>
    </div>`;
  const text = [
    "A new message from the Dil Raju Dreams website.",
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    m.message,
    ...(files.length ? ["", "Attached files:", ...files.map((f) => `${f.name} (${fileSize(f.size)}): ${f.href}`)] : []),
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "Dil Raju Dreams website <onboarding@resend.dev>",
        to: [site.inbox],
        reply_to: m.email,
        subject: `Dil Raju Dreams website: a message from ${m.name}`,
        html,
        text,
      }),
    });
    if (!res.ok) console.error("Resend refused the email:", res.status, await res.text());
    return res.ok ? "sent" : "error";
  } catch (e) {
    console.error("Resend could not be reached:", e);
    return "error";
  }
}
