# Submissions sheet: setup

When a member sends a message from the website:

1. It is saved on the site and shown on their profile (as before).
2. Claude reads the message and the files it can open (PDFs, photos, text) and scores it from 1 to 10 against your criteria.
3. It is added as a row in this Google Sheet, with the score and the reasons. The files they attached are saved in your Google Drive (a folder per submission, inside "Dil Raju Dreams submissions"); in the row, each file name opens the file, and the first photo shows as a preview.
4. If the score reaches your cut-off, the sheet emails it to your inbox, with the files attached. Reply to that email to answer the member.

About 15 minutes, once.

## 1. Make the sheet

1. Open <https://sheets.new> and name it, for example "DRD website submissions".
2. Go to **Extensions → Apps Script**. Delete what's there, paste all of `Code.gs` (next to this file), and press **Save**.
3. In the toolbar, choose **setup** and press **Run**. Google asks for permission:
   - choose your account, then **Advanced → Go to (your project) (unsafe)**, then **Allow**. It's "unverified" only because it's your own script.
4. Open **Execution log** at the bottom and copy the long secret after "SHEET_WEBHOOK_SECRET".

## 2. Put it online

1. **Deploy → New deployment**. Click the gear icon, choose **Web app**.
2. Set **Execute as: Me** and **Who has access: Anyone**. Press **Deploy**.
3. Copy the **Web app URL** (it ends in `/exec`).

"Anyone" only means the website can reach it. Every request must carry the secret, or it is refused.

## 3. Tell the website

In Vercel: **Project → Settings → Environment Variables**. Add these three, then **Redeploy**:

| Name | Value |
|---|---|
| `SHEET_WEBHOOK_URL` | the Web app URL from step 2 |
| `SHEET_WEBHOOK_SECRET` | the secret from step 1 |
| `ANTHROPIC_API_KEY` | from <https://console.anthropic.com> → API keys (the account needs credits) |
| `ANTHROPIC_WORKSPACE_ID` | only if Claude says the key "is not scoped to a workspace": the workspace's ID (`wrkspc_…`) from Console → Settings → Workspaces. Or make the key inside a workspace instead. |

## 4. Your settings

These are in the sheet's **Settings** tab. Change them any time and they apply to the next submission.

- **Inbox**: where emails go. For several addresses, separate them with commas.
- **Cut-off score**: a submission at this score or higher is emailed. It starts at 7.
- **What we're looking for**: the criteria Claude scores against, in plain words.

In **Submissions**, tick **Email it now** on any row to email it whatever its score.

## Good to know

- The emails come from the Google account that owns the sheet. A free Gmail account can send about 100 a day; Google Workspace allows 1,500.
- If Claude can't score a message (no key, or an error), the row is still added with "Not scored: …" in Verdict, and nothing is emailed. Tick **Email it now** to send it.
- Video, audio and Word files are judged by their name only; Claude reads PDFs, photos and plain text.
- Members' messages and files now go to Google (the sheet) and to Anthropic (the review). Mention this in the site's privacy terms.
- If you paste a new version of `Code.gs`: **Save**, run **setup** again (it keeps your secret and settings, and asks for any new permission), then **Deploy → Manage deployments → pencil icon → Version: New version → Deploy**. The URL stays the same.
- Files over 20 MB (like long videos) aren't copied to Drive; the row links to them on the website instead.
