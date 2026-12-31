// Calendar helpers for the schedule screens: Calendar & Schedule (54), Availability (41), Add Slot (57) and Consultation
// Booking (45). Dates are yyyy-mm-dd calendar days (Pakistan time, from pktDay in src/lib/format.ts) handled in UTC, so a
// day never shifts with the viewer's time zone. Each page passes "today" from the server, so server and browser agree.
import type { ConsultationStatus } from "@/lib/api/practice";

export type Month = { year: number; month: number }; // month 0 = January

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

/** "Dec 16, 2025" for a calendar day. */
export const longDay = (iso: string) => fmt(iso, { month: "short", day: "2-digit", year: "numeric" });

/** The months from `before` months ahead of today's to `after` months after it. */
export function monthsAround(today: string, before: number, after: number): Month[] {
  const y = Number(today.slice(0, 4));
  const m = Number(today.slice(5, 7)) - 1;
  return Array.from({ length: before + after + 1 }, (_, i) => {
    const d = new Date(Date.UTC(y, m - before + i, 1));
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() };
  });
}

export const monthStart = (m: Month) => isoOf(new Date(Date.UTC(m.year, m.month, 1)));
export const monthEnd = (m: Month) => isoOf(new Date(Date.UTC(m.year, m.month + 1, 0)));
export const monthLabel = (m: Month) => fmt(monthStart(m), { month: "long", year: "numeric" });
export const monthOf = (iso: string, months: Month[]) => Math.max(0, months.findIndex((m) => iso.slice(0, 7) === monthStart(m).slice(0, 7)));

export type Cell = { iso: string; day: number; inMonth: boolean };

// Whole weeks, Sunday first, with the neighbouring months' days filling the first and last week.
export function monthCells(m: Month): Cell[] {
  const lead = new Date(Date.UTC(m.year, m.month, 1)).getUTCDay();
  const days = new Date(Date.UTC(m.year, m.month + 1, 0)).getUTCDate();
  const start = addDays(monthStart(m), -lead);
  return Array.from({ length: Math.ceil((lead + days) / 7) * 7 }, (_, k) => {
    const iso = addDays(start, k);
    return { iso, day: utc(iso).getUTCDate(), inMonth: utc(iso).getUTCMonth() === m.month };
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
  mode?: string;
  where?: string;
  caseTitle?: string;
  status?: ConsultationStatus;
  href?: string;
};
