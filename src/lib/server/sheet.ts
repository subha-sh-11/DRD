import { reviewProblem, reviewReady, reviewSubmission, type Review, type Submission } from "@/lib/server/review";
import { loadUploads } from "@/lib/server/uploads";

/*
 * What happens to a member's message after the site has saved it (it runs after the member has
 * their answer, so they never wait for it):
 *   1. read the team's criteria from the Google Sheet's Settings tab,
 *   2. Claude scores the message and its files against them (review.ts),
 *   3. add it as a row in the sheet's Submissions tab, with the score and the reasons, and its
 *      files themselves (the sheet's script saves them in Google Drive and links them in the row).
 * The sheet's own script then emails the row to the team's inbox if the score reaches the cut-off
 * in Settings (see integrations/google-sheet). Set up with two environment variables:
 *   SHEET_WEBHOOK_URL     the sheet script's web app address (…/exec)
 *   SHEET_WEBHOOK_SECRET  the secret the script's setup printed
 */

export const sheetReady = () => Boolean(process.env.SHEET_WEBHOOK_URL && process.env.SHEET_WEBHOOK_SECRET);

const DEFAULT_CRITERIA =
  "Original, specific work for Telugu cinema. Writers: a clear story idea or a script sample. Directors: a short film, showreel or a clear vision. Actors: photos or a showreel, and some experience. Technicians: samples of their work.";

type Settings = { criteria: string };

async function readSettings(): Promise<Settings> {
  const url = new URL(process.env.SHEET_WEBHOOK_URL!);
  url.searchParams.set("key", process.env.SHEET_WEBHOOK_SECRET!);
  const res = await fetch(url, { signal: AbortSignal.timeout(20_000), cache: "no-store" });
  const json = (await res.json()) as { ok?: boolean; criteria?: string; error?: string };
  if (!json.ok) throw new Error(json.error ?? `the sheet answered ${res.status}`);
  return { criteria: json.criteria?.trim() || DEFAULT_CRITERIA };
}

export async function reviewAndRecord(m: Submission & { id: number }, origin: string) {
  if (!sheetReady()) return;

  let criteria = DEFAULT_CRITERIA;
  let review: Review | null = null;
  let problem = "";
  try {
    criteria = (await readSettings()).criteria;
  } catch (e) {
    console.error("Couldn't read the sheet's Settings; using the default criteria:", e);
  }
  const files = await loadUploads(m.files);
  if (reviewReady()) {
    try {
      review = await reviewSubmission(m, files, criteria);
    } catch (e) {
      console.error("Review failed:", e);
      problem = reviewProblem(e);
    }
  } else {
    problem = "Not scored: ANTHROPIC_API_KEY isn't set";
  }

  const row = {
    key: process.env.SHEET_WEBHOOK_SECRET,
    id: m.id,
    received: new Date().toISOString(),
    name: m.name,
    email: m.email,
    phone: m.phone,
    craft: m.craft,
    location: m.location,
    message: m.message,
    // each file itself (base64), or, if it was too large to copy, where it is kept
    files: files.map(({ file, data, problem }) => ({
      name: file.name,
      type: file.type,
      size: file.size,
      url: new URL(file.url, origin).href,
      data: data ? data.toString("base64") : null,
      note: problem ?? "",
    })),
    score: review?.score ?? "",
    verdict: review?.verdict ?? problem,
    strengths: review?.strengths.join("\n") ?? "",
    concerns: review?.concerns.join("\n") ?? "",
  };
  try {
    const res = await fetch(process.env.SHEET_WEBHOOK_URL!, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(50_000),
    });
    const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!json.ok) console.error("The sheet didn't take the row:", json.error ?? res.status);
  } catch (e) {
    console.error("Couldn't reach the sheet:", e);
  }
}
