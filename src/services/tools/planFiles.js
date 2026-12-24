// The files a plan can be taken away as.
import { pad } from "./months.js";

// A name starting with = + - or @ would be read as a formula by a spreadsheet.
const cell = (value) => {
  const text = String(value);
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const toCsv = (rows) => `\uFEFF${rows.map((r) => r.map(cell).join(",")).join("\r\n")}`;

// A calendar reminder on the same day every month (or every few) until the
// plan ends. It
// leaves amounts out, since they change and calendars get shared.
export function monthlyReminder({ month, day, count, every = 1, title, text, path, now = new Date() }) {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FINAIW//Planning tools//EN",
    "BEGIN:VEVENT",
    `UID:${stamp}${path.replace(/\//g, "-")}@finaiw.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${month.replace("-", "")}${pad(day)}`,
    `RRULE:FREQ=MONTHLY;INTERVAL=${every};COUNT=${count}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${text}`,
    `URL:https://www.finaiw.com${path}`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${title}`,
    "TRIGGER:PT9H",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
