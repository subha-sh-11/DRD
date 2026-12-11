/**
 * Dil Raju Dreams: the website's submissions sheet.
 *
 * The website adds a row here for every message a member sends, already reviewed and scored by
 * Claude, with the files they attached. This script:
 *  - saves those files in Google Drive (a folder per submission, inside "Dil Raju Dreams submissions"),
 *    and links each one in the row, so it opens just as it was sent; the first photo shows as a preview;
 *  - emails the row, with the files attached, to the team's inbox when its score reaches the cut-off
 *    in the Settings tab. Tick "Email it now" on any row to email it by hand.
 *
 * Setup: see SETUP.md next to this file. Paste this whole file into Extensions → Apps Script.
 */

/** Bumped with each change to this file, so the website (and a status check) can tell which one is live. */
const VERSION = 4;
const SUBMISSIONS = "Submissions";
const SETTINGS = "Settings";
const FOLDER = "Dil Raju Dreams submissions";
const HEADERS = ["Received", "Name", "Email", "Phone", "Craft", "Location", "Message", "Files", "Preview", "Score", "Verdict", "Strengths", "Concerns", "Emailed", "Email it now", "Site ID"];
const COL = HEADERS.reduce((m, h, i) => ((m[h] = i + 1), m), {});
/** Files attached to the email when they come to this much or less in all (Gmail takes 25 MB). */
const ATTACH_LIMIT = 20 * 1024 * 1024;

const DEFAULT_SETTINGS = [
  ["Inbox", "subhashraj_k@lorvenaistudio.com", "Where submissions that pass are emailed. For several addresses, separate them with commas."],
  ["Cut-off score", 7, "Submissions scoring this or higher (out of 10) are emailed."],
  [
    "What we're looking for",
    "Original, specific work for Telugu cinema. Writers: a clear story idea or a script sample. Directors: a short film, showreel or a clear vision. Actors: photos or a showreel, and some experience. Technicians: samples of their work. A message with no work attached should still be clear and serious.",
    "Claude scores every submission against this. Write it in plain words, and change it any time.",
  ],
];

/**
 * Run from the editor once, and again after pasting a new version of this file: makes the tabs, the
 * secret, the Drive folder and the trigger, and asks for the permissions it needs.
 */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  submissionsSheet_();

  let st = ss.getSheetByName(SETTINGS);
  if (!st) st = ss.insertSheet(SETTINGS);
  if (st.getLastRow() < 2) {
    st.getRange(1, 1, 1, 3).setValues([["Setting", "Value", "What it does"]]).setFontWeight("bold");
    st.getRange(2, 1, DEFAULT_SETTINGS.length, 3).setValues(DEFAULT_SETTINGS);
    st.setColumnWidth(1, 190).setColumnWidth(2, 520).setColumnWidth(3, 420);
    st.getRange(2, 1, DEFAULT_SETTINGS.length, 3).setWrap(true).setVerticalAlignment("top");
    st.setFrozenRows(1);
  }
  const blank = ss.getSheetByName("Sheet1");
  if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 2) ss.deleteSheet(blank);

  const props = PropertiesService.getScriptProperties();
  let secret = props.getProperty("WEBHOOK_SECRET");
  if (!secret) {
    secret = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
    props.setProperty("WEBHOOK_SECRET", secret);
  }
  if (!ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === "onSheetEdit")) {
    ScriptApp.newTrigger("onSheetEdit").forSpreadsheet(ss).onEdit().create();
  }

  // The Drive folder for members' files, which the inbox can open (so links in emails work there too)
  const folder = rootFolder_();
  settings_()
    .inbox.split(",")
    .map((x) => x.trim())
    .filter(Boolean)
    .forEach((email) => {
      try {
        folder.addViewer(email);
      } catch (err) {
        Logger.log("Couldn't share the files folder with " + email + ": " + err);
      }
    });
  MailApp.getRemainingDailyQuota(); // asks for permission to send email now, not on the first submission

  Logger.log("Setup done. Files go to the Drive folder: " + folder.getUrl());
  Logger.log("Put this in Vercel as SHEET_WEBHOOK_SECRET:\n" + secret);
}

/** The website asks for the criteria before Claude reviews a submission; with &check=1, a status report. */
function doGet(e) {
  if (!allowed_(e.parameter.key)) return json_({ ok: false, error: "not allowed" });
  const s = settings_();
  if (e.parameter.check) return json_(status_(s));
  return json_({ ok: true, version: VERSION, criteria: s.criteria, cutoff: s.cutoff });
}

/** Is everything in place? The version live, the columns, the last row, the Drive folder, email and the trigger. */
function status_(s) {
  const out = { ok: true, version: VERSION, inbox: Boolean(s.inbox), cutoff: s.cutoff, criteria: Boolean(s.criteria) };
  const sh = submissionsSheet_(); // (also adds any missing columns)
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  out.columnsOk = HEADERS.every((h, i) => head[i] === h);
  out.rows = Math.max(0, sh.getLastRow() - 1);
  if (out.rows) {
    const r = sh.getLastRow();
    const v = sh.getRange(r, 1, 1, HEADERS.length).getValues()[0];
    const get = (h) => v[COL[h] - 1];
    const preview = get("Preview");
    out.last = {
      received: String(get("Received")),
      name: String(get("Name")),
      craft: String(get("Craft")),
      location: String(get("Location")),
      score: get("Score"),
      verdict: String(get("Verdict")).slice(0, 160),
      emailed: String(get("Emailed")),
      files: fileLinks_(sh.getRange(r, COL.Files)).map((l) => ({ name: l.name, inDrive: /drive\.google\.com/.test(l.url) })),
      preview: Boolean(preview && typeof preview === "object" && typeof preview.getAltTextTitle === "function"),
    };
  }
  try {
    const it = rootFolder_().getFolders();
    let n = 0;
    while (it.hasNext() && n < 5000) {
      it.next();
      n++;
    }
    out.drive = { ok: true, submissionFolders: n };
  } catch (err) {
    out.drive = { ok: false, error: String(err) };
  }
  try {
    out.emailsLeftToday = MailApp.getRemainingDailyQuota();
  } catch (err) {
    out.emailsLeftToday = "error: " + err;
  }
  out.emailItNowTrigger = ScriptApp.getProjectTriggers().some((t) => t.getHandlerFunction() === "onSheetEdit");
  return out;
}

/** The website adds a reviewed submission, with its files. */
function doPost(e) {
  let d;
  try {
    d = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: "bad request" });
  }
  if (!allowed_(d.key)) return json_({ ok: false, error: "not allowed" });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = submissionsSheet_();
    const scored = d.score !== "" && d.score !== null && d.score !== undefined;
    const files = Array.isArray(d.files) ? d.files : [];
    const received = new Date(d.received || Date.now());
    const row = [received, d.name, d.email, d.phone, d.craft, d.location || "", d.message, "", "", scored ? Number(d.score) : "", d.verdict, d.strengths, d.concerns, "", false, d.id];
    sh.appendRow(row.map(cell_));
    const r = sh.getLastRow();
    sh.getRange(r, COL["Email it now"]).insertCheckboxes();

    const saved = saveFiles_(files, received, d.name);
    if (saved.length) setFilesCell_(sh.getRange(r, COL.Files), saved);
    previewCell_(sh, r, files);

    const s = settings_();
    if (scored && Number(d.score) >= s.cutoff) emailRow_(sh, r, s, "scored " + Number(d.score) + "/10");
    return json_({ ok: true, row: r });
  } finally {
    lock.releaseLock();
  }
}

/** Ticking "Email it now" on a row emails it, whatever its score. */
function onSheetEdit(e) {
  const sh = e.range.getSheet();
  if (sh.getName() !== SUBMISSIONS || e.range.getRow() < 2 || e.range.getColumn() !== COL["Email it now"]) return;
  if (e.range.getValue() !== true) return;
  emailRow_(sh, e.range.getRow(), settings_(), "sent by hand");
}

/** Saves each file sent in Drive; returns [{name, url, note}] (url empty if it couldn't be kept). */
function saveFiles_(files, received, name) {
  if (!files.length) return [];
  let folder = null;
  return files.map((f) => {
    const fileName = String(f.name || "file");
    if (f.data) {
      try {
        if (!folder) {
          const stamp = Utilities.formatDate(received, Session.getScriptTimeZone(), "yyyy-MM-dd HH.mm");
          folder = rootFolder_().createFolder(stamp + " " + String(name || "member").slice(0, 60));
        }
        const blob = Utilities.newBlob(Utilities.base64Decode(f.data), f.type || "application/octet-stream", fileName);
        return { name: fileName, url: folder.createFile(blob).getUrl(), note: "" };
      } catch (err) {
        Logger.log("Couldn't save " + fileName + ": " + err);
        return { name: fileName, url: "", note: "couldn't be saved" };
      }
    }
    // Too large to copy: link to where the website keeps it, if that's online
    const online = /^https:\/\//.test(String(f.url || ""));
    return { name: fileName, url: online ? String(f.url) : "", note: online ? "" : f.note || "not copied" };
  });
}

/** The file names, one per line, each a link that opens the file. */
function setFilesCell_(range, saved) {
  const lines = saved.map((s) => s.name + (s.url ? "" : " (" + s.note + ")"));
  const builder = SpreadsheetApp.newRichTextValue().setText(lines.join("\n"));
  let at = 0;
  saved.forEach((s, i) => {
    if (s.url) builder.setLinkUrl(at, at + s.name.length, s.url);
    at += lines[i].length + 1;
  });
  range.setRichTextValue(builder.build());
}

/** The first photo sent, shown in the row. */
function previewCell_(sh, r, files) {
  const img = files.find((f) => f.data && /^image\/(jpeg|png|webp|gif)$/.test(f.type) && f.data.length < 2500000);
  if (!img) return;
  try {
    const cell = SpreadsheetApp.newCellImage()
      .setSourceUrl("data:" + img.type + ";base64," + img.data)
      .setAltTextTitle(String(img.name))
      .build();
    sh.getRange(r, COL.Preview).setValue(cell);
    sh.setRowHeight(r, 150);
  } catch (err) {
    Logger.log("No preview for " + img.name + ": " + err);
  }
}

/** The links in a row's Files cell: [{name, url}]. */
function fileLinks_(range) {
  const rich = range.getRichTextValue();
  if (!rich) return [];
  return rich
    .getRuns()
    .filter((run) => run.getLinkUrl())
    .map((run) => ({ name: run.getText(), url: run.getLinkUrl() }));
}

function emailRow_(sh, r, s, why) {
  if (!s.inbox) return;
  const v = sh.getRange(r, 1, 1, HEADERS.length).getValues()[0];
  const get = (h) => String(v[COL[h] - 1] == null ? "" : v[COL[h] - 1]);
  const list = (t) => t.split("\n").filter(Boolean);
  const score = get("Score") ? get("Score") + "/10" : "not scored";
  const subject = "Dil Raju Dreams: " + get("Name") + " (" + (get("Craft") || "General") + "), " + score;

  // The files themselves go with the email (when they fit); every file is also linked
  const links = fileLinks_(sh.getRange(r, COL.Files));
  const attachments = [];
  let total = 0;
  links.forEach((l) => {
    const id = (l.url.match(/\/d\/([\w-]{20,})/) || [])[1];
    if (!id) return;
    try {
      const file = DriveApp.getFileById(id);
      if (total + file.getSize() > ATTACH_LIMIT) return;
      total += file.getSize();
      attachments.push(file.getBlob());
    } catch (err) {
      Logger.log("Couldn't attach " + l.name + ": " + err);
    }
  });
  const files = list(get("Files")).map((line) => {
    const link = links.find((l) => line.indexOf(l.name) === 0);
    return link ? '<li><a href="' + esc_(link.url) + '">' + esc_(line) + "</a></li>" : "<li>" + esc_(line) + "</li>";
  });

  const html =
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#0f0d0b;line-height:1.5">' +
    '<p style="margin:0 0 4px;color:#6b6560">A submission from the Dil Raju Dreams website, ' + esc_(why) + ".</p>" +
    '<p style="margin:0 0 16px;font-size:18px"><b>' + esc_(score) + "</b> · " + esc_(get("Verdict")) + "</p>" +
    '<table cellpadding="5" style="border-collapse:collapse;margin-bottom:16px">' +
    [["Name", get("Name")], ["Email", get("Email")], ["Phone", get("Phone")], ["Craft", get("Craft")], ["Location", get("Location")]]
      .map((p) => '<tr><td style="color:#6b6560;padding-right:18px">' + p[0] + "</td><td>" + esc_(p[1]) + "</td></tr>")
      .join("") +
    "</table>" +
    (get("Strengths") ? '<p style="margin:0 0 4px;color:#6b6560">Strengths</p><ul style="margin:0 0 12px">' + list(get("Strengths")).map((x) => "<li>" + esc_(x) + "</li>").join("") + "</ul>" : "") +
    (get("Concerns") ? '<p style="margin:0 0 4px;color:#6b6560">Concerns</p><ul style="margin:0 0 12px">' + list(get("Concerns")).map((x) => "<li>" + esc_(x) + "</li>").join("") + "</ul>" : "") +
    '<p style="margin:0 0 4px;color:#6b6560">Their message</p>' +
    '<p style="white-space:pre-line;border-left:3px solid #d9631a;padding-left:12px;margin:0 0 16px">' + esc_(get("Message")) + "</p>" +
    (files.length
      ? '<p style="margin:0 0 4px;color:#6b6560">Their files' + (attachments.length ? " (also attached to this email)" : "") + '</p><ul style="margin:0">' + files.join("") + "</ul>"
      : "") +
    '<p style="margin-top:20px;color:#6b6560;font-size:13px">Reply to this email to answer ' + esc_(get("Name")) + " directly. Every submission is in the sheet.</p></div>";
  const text = [subject, "", get("Verdict"), "", "Email: " + get("Email"), "Phone: " + get("Phone"), "Location: " + get("Location"), "", get("Message"), "", get("Files")].join("\n");

  const mail = { to: s.inbox, subject: subject, htmlBody: html, body: text, replyTo: get("Email"), name: "Dil Raju Dreams website" };
  if (attachments.length) mail.attachments = attachments;
  MailApp.sendEmail(mail);
  sh.getRange(r, COL["Emailed"]).setValue(Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "d MMM yyyy, HH:mm") + " (" + why + ")");
}

function submissionsSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SUBMISSIONS);
  if (!sh) sh = ss.insertSheet(SUBMISSIONS, 0);
  const widths = { Received: 150, Name: 150, Email: 210, Phone: 130, Craft: 130, Location: 170, Message: 380, Files: 260, Preview: 170, Score: 60, Verdict: 320, Strengths: 300, Concerns: 300, Emailed: 190, "Email it now": 100, "Site ID": 70 };
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight("bold");
    sh.setFrozenRows(1);
    HEADERS.forEach((h, i) => sh.setColumnWidth(i + 1, widths[h]));
    sh.getRange(2, 1, sh.getMaxRows() - 1, HEADERS.length).setWrap(true).setVerticalAlignment("top");
    sh.getRange(2, COL.Received, sh.getMaxRows() - 1, 1).setNumberFormat("d mmm yyyy, hh:mm");
  } else {
    // A sheet made by an earlier version of this script may lack newer columns (Location, Preview):
    // add each one in its place, keeping the rows already there
    const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
    HEADERS.forEach((h, i) => {
      if (head.indexOf(h) >= 0) return;
      if (i === 0) sh.insertColumnBefore(1);
      else sh.insertColumnAfter(i);
      sh.getRange(1, i + 1).setValue(h).setFontWeight("bold");
      sh.setColumnWidth(i + 1, widths[h]);
      head.splice(i, 0, h);
    });
  }
  return sh;
}

/** The Drive folder that holds members' files (found again by its id). */
function rootFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("FOLDER_ID");
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (err) {
      // deleted or moved out of reach: make a new one
    }
  }
  const folder = DriveApp.createFolder(FOLDER);
  props.setProperty("FOLDER_ID", folder.getId());
  return folder;
}

function settings_() {
  const st = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS);
  const m = {};
  if (st && st.getLastRow() > 1) {
    st.getRange(2, 1, st.getLastRow() - 1, 2).getValues().forEach((p) => {
      if (p[0]) m[String(p[0]).trim()] = p[1];
    });
  }
  return {
    inbox: String(m["Inbox"] || "").trim(),
    cutoff: Number(m["Cut-off score"]) || 7,
    criteria: String(m["What we're looking for"] || "").trim(),
  };
}

function allowed_(key) {
  const secret = PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET");
  return Boolean(secret) && key === secret;
}

/** Text a member typed that starts like a formula (= + - @) is kept as text, never run. */
function cell_(v) {
  return typeof v === "string" && /^[=+\-@]/.test(v) ? "'" + v : v == null ? "" : v;
}

function esc_(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
