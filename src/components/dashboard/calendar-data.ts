// Calendar dates and events for the schedule screens: Calendar & Schedule (54), Availability (41), Add Slot (57) and
// Consultation Booking (45). Dates are yyyy-mm-dd calendar dates handled in UTC, so a day never shifts with the time zone.
// Consultations come from appointments-data.ts and court dates from the cases in sample-data.ts; only the personal events
// live here.
import { APPOINTMENTS, type Status } from "./appointments-data";
import { CASES } from "./sample-data";

// The sample data's "today": mockups 41, 45 and 57 all mark Dec 17, 2025.
export const TODAY = "2025-12-17";

// shortcut: the sample data covers Dec 2025 – Jan 2026 only, so calendars page between these two months; take the range from the API.
export const MONTHS = [
  { year: 2025, month: 11 },
  { year: 2026, month: 0 },
];

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const isoOf = (d: Date) => d.toISOString().slice(0, 10);

export const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...o }).format(utc(iso));
export const weekday = (iso: string) => utc(iso).getUTCDay(); // 0 = Sunday
export function addDays(iso: string, n: number) {
  const d = utc(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return isoOf(d);
}

export const monthStart = (i: number) => isoOf(new Date(Date.UTC(MONTHS[i].year, MONTHS[i].month, 1)));
export const monthLabel = (i: number) => fmt(monthStart(i), { month: "long", year: "numeric" });
export const monthOf = (iso: string) => Math.max(0, MONTHS.findIndex((_, i) => iso.slice(0, 7) === monthStart(i).slice(0, 7)));
export const FIRST_DAY = monthStart(0);
export const LAST_DAY = isoOf(new Date(Date.UTC(MONTHS[MONTHS.length - 1].year, MONTHS[MONTHS.length - 1].month + 1, 0)));

export type Cell = { iso: string; day: number; inMonth: boolean };

// Whole weeks, Sunday first, with the neighbouring months' days filling the first and last week.
export function monthCells(i: number): Cell[] {
  const { year, month } = MONTHS[i];
  const lead = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const start = addDays(monthStart(i), -lead);
  return Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, k) => {
    const iso = addDays(start, k);
    return { iso, day: utc(iso).getUTCDate(), inMonth: utc(iso).getUTCMonth() === month };
  });
}

export type EventKind = "consultation" | "court" | "personal";

export type CalendarEvent = {
  id: string;
  date: string;
  kind: EventKind;
  title: string;
  label: string; // one-line text for Upcoming Activity
  start?: string; // "10:00 AM"; missing for all-day items
  time?: string;
  who?: string;
  mode?: "Video Call" | "In-Person";
  where?: string;
  caseTitle?: string;
  status?: Status;
  href?: string;
};

// The advocate's own entries. Dec 25 is also one of the unavailable dates on screen 41.
const PERSONAL: CalendarEvent[] = [
  { id: "per-1220", date: "2025-12-20", kind: "personal", title: "Chamber Meeting", label: "Chamber meeting", start: "02:00 PM", time: "02:00 PM – 03:00 PM (1 hr)", where: "Chamber (Lahore)" },
  { id: "per-1225", date: "2025-12-25", kind: "personal", title: "Public Holiday", label: "Quaid-e-Azam Day (holiday)", time: "All day · Quaid-e-Azam Day" },
];

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// "Dec 30, 2025" (the cases' format) to "2025-12-30".
function parseDate(s: string) {
  const [m, d, y] = s.replace(",", "").split(" ");
  return `${y}-${String(MON.indexOf(m) + 1).padStart(2, "0")}-${d.padStart(2, "0")}`;
}

const toMinutes = (t?: string) => {
  if (!t) return -1;
  const [hm, ap] = t.split(" ");
  const [h, m] = hm.split(":").map(Number);
  return (h % 12) * 60 + m + (ap === "PM" ? 720 : 0);
};

// Cancelled consultations are left off the calendar.
export const EVENTS: CalendarEvent[] = [
  ...APPOINTMENTS.filter((a) => a.status !== "Cancelled").map((a): CalendarEvent => ({
    id: a.id, date: a.date, kind: "consultation", title: "Consultation Session", label: `Consultation with ${a.client.name}`,
    start: a.start, time: `${a.start} – ${a.end} (${a.minutes} min)`, who: a.client.name, mode: a.mode, status: a.status,
    href: `/advocate/appointments/${a.id}`,
  })),
  ...CASES.flatMap((c): CalendarEvent[] => c.nextHearing ? [{
    id: `court-${c.id}`, date: parseDate(c.nextHearing), kind: "court", title: "Court Hearing", label: `Court hearing: ${c.title}`,
    caseTitle: `${c.title} (${c.ref})`, where: c.court, href: `/advocate/cases/${c.id}`,
  }] : []),
  ...PERSONAL,
].sort((a, b) => a.date.localeCompare(b.date) || toMinutes(a.start) - toMinutes(b.start));

export const eventsOn = (iso: string) => EVENTS.filter((e) => e.date === iso);
