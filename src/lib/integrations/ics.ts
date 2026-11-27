export interface IcsEventInput {
  id: string;
  title: string;
  description?: string;
  startsAt: string;
  endsAt: string;
}

function formatIcsUtc(iso: string): string {
  const d = new Date(iso);
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

export function generateIcsCalendar(
  calendarName: string,
  events: IcsEventInput[]
): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//VSP 2.0//Virtual Study Partner//EN",
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
  ];

  for (const ev of events) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${ev.id}@vsp2.local`,
      `DTSTAMP:${formatIcsUtc(new Date().toISOString())}`,
      `DTSTART:${formatIcsUtc(ev.startsAt)}`,
      `DTEND:${formatIcsUtc(ev.endsAt)}`,
      `SUMMARY:${escapeIcsText(ev.title)}`,
      `DESCRIPTION:${escapeIcsText(ev.description ?? "")}`,
      "END:VEVENT"
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
