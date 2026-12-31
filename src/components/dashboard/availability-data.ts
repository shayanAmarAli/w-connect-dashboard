// Weekly working hours (screens 41, 57 and 45) as the API stores them: windows per weekday (dayOfWeek 0 = Monday … 6 =
// Sunday) with PKT "HH:MM" times, several allowed per day. The editor shows a day as start, end and an optional break, so
// two windows read as one day with a break between them. A day with three or more windows can't be shown that way; it is
// kept as it is (read-only) and saved back unchanged.
import type { AvailabilityWindow } from "@/lib/api/practice";
import { weekday } from "./calendar-data";

export type Day = { name: string; on: boolean; start: string; end: string; brk: string; locked?: AvailabilityWindow[] };

export const NO_BREAK = "none";
const NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const toMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

// Minutes since midnight to "09:00 AM".
export function clock(min: number) {
  const h = Math.floor(min / 60) % 24;
  return `${String(h % 12 || 12).padStart(2, "0")}:${String(min % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export const hhmm = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

/** Hourly times from 07:00 to 22:00, plus any other time a day already uses, as select options. */
export function hourOptions(extra: string[] = []) {
  const set = new Set([...Array.from({ length: 16 }, (_, i) => hhmm((7 + i) * 60)), ...extra]);
  return [...set].sort().map((value) => ({ value, label: clock(toMin(value)) }));
}

/** "13:00-14:00" break values; "none" is no break. */
export const breakLabel = (brk: string) => (brk === NO_BREAK ? "No break" : `Break: ${brk.split("-").map((t) => clock(toMin(t))).join(" – ")}`);
export const BREAKS = ["12:00-13:00", "13:00-14:00", "14:00-15:00"];

export function fromWindows(windows: AvailabilityWindow[]): Day[] {
  return NAMES.map((name, i) => {
    const mine = windows.filter((w) => w.dayOfWeek === i).sort((a, b) => a.start.localeCompare(b.start));
    if (mine.length === 0) return { name, on: false, start: "09:00", end: "17:00", brk: NO_BREAK };
    if (mine.length === 1) return { name, on: true, start: mine[0].start, end: mine[0].end, brk: NO_BREAK };
    if (mine.length === 2) return { name, on: true, start: mine[0].start, end: mine[1].end, brk: `${mine[0].end}-${mine[1].start}` };
    return { name, on: true, start: mine[0].start, end: mine[mine.length - 1].end, brk: NO_BREAK, locked: mine };
  });
}

/** What's wrong with a day's hours, or null. */
export function dayProblem(d: Day) {
  if (!d.on || d.locked) return null;
  if (d.end <= d.start) return `${d.name}: the end time must be after the start time.`;
  if (d.brk !== NO_BREAK) {
    const [from, to] = d.brk.split("-");
    if (from <= d.start || to >= d.end) return `${d.name}: the break must fall inside the working hours.`;
  }
  return null;
}

export function toWindows(days: Day[]): AvailabilityWindow[] {
  return days.flatMap((d, dayOfWeek) => {
    if (!d.on) return [];
    if (d.locked) return d.locked;
    if (d.brk === NO_BREAK) return [{ dayOfWeek, start: d.start, end: d.end }];
    const [from, to] = d.brk.split("-");
    return [{ dayOfWeek, start: d.start, end: from }, { dayOfWeek, start: to, end: d.end }];
  });
}

/** The windows that cover a calendar day (its weekday). */
export const windowsOn = (iso: string, windows: AvailabilityWindow[]) => windows.filter((w) => w.dayOfWeek === (weekday(iso) + 6) % 7);
