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

const icsText = (text) => text.replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/[\r\n]+/g, " ");

// Lines over 75 bytes have to continue on the next one, after a space.
function fold(line) {
  const parts = [];
  let part = "";
  let size = 0;
  for (const char of line) {
    const bytes = new TextEncoder().encode(char).length;
    if (size + bytes > 73) {
      parts.push(part);
      part = "";
      size = 0;
    }
    part += char;
    size += bytes;
  }
  return [...parts, part].join("\r\n ");
}

const alarm = (trigger, title) => ["BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${title}`, `TRIGGER:${trigger}`, "END:VALARM"];

/**
 * Many dates in one calendar file:
 * [{ id, month, day, every, count, title, early }]. Each reminds at 9am, and
 * `early` ones also a week before. The 29th to 31st fall on a short month's
 * last day.
 */
export function calendarFile(events, stamp = new Date()) {
  const made = stamp.toISOString().replace(/[-:]|\.\d+/g, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FINAIW//Money calendar//EN",
    ...events.flatMap(({ id, month, day, every, count, title, early }) => {
      const last = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
      const days = day > 28 ? `BYMONTHDAY=${Array.from({ length: day - 27 }, (_, i) => 28 + i).join(",")};BYSETPOS=-1;` : "";
      const name = icsText(title);
      return [
        "BEGIN:VEVENT",
        `UID:money-${id}-${month}@finaiw.com`,
        `DTSTAMP:${made}`,
        `DTSTART;VALUE=DATE:${month.replace("-", "")}${pad(Math.min(day, last))}`,
        ...(count > 1 ? [`RRULE:FREQ=MONTHLY;INTERVAL=${every};${days}COUNT=${count}`] : []),
        `SUMMARY:${name}`,
        "TRANSP:TRANSPARENT",
        "URL:https://www.finaiw.com/money-calendar",
        ...alarm("PT9H", name),
        ...(early ? alarm("-P6DT15H", name) : []),
        "END:VEVENT",
      ];
    }),
    "END:VCALENDAR",
    "",
  ]
    .map(fold)
    .join("\r\n");
}
