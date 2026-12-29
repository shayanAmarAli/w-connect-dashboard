// Sample working hours for advocate "Ayesha Khan" (screens 41, 57 and 45) until there is an availability API.
import { weekday } from "./calendar-data";

export type Day = { name: string; on: boolean; start: string; end: string; brk: string };

// Minutes since midnight to "09:00 AM".
export function clock(min: number) {
  const h = Math.floor(min / 60) % 24;
  return `${String(h % 12 || 12).padStart(2, "0")}:${String(min % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

export const HOURS = Array.from({ length: 15 }, (_, i) => clock((7 + i) * 60)); // 07:00 AM – 09:00 PM
export const BREAKS = ["No break", "12:00 PM – 01:00 PM", "01:00 PM – 02:00 PM", "02:00 PM – 03:00 PM"];

const weekdayHours = { on: true, start: "09:00 AM", end: "05:00 PM", brk: "01:00 PM – 02:00 PM" };
const closed = { on: false, start: "09:00 AM", end: "05:00 PM", brk: "No break" };

// Monday first, as on screen 41.
export const WEEK: Day[] = [
  { name: "Monday", ...weekdayHours },
  { name: "Tuesday", ...weekdayHours },
  { name: "Wednesday", ...weekdayHours },
  { name: "Thursday", ...weekdayHours },
  { name: "Friday", ...weekdayHours },
  { name: "Saturday", ...closed },
  { name: "Sunday", ...closed },
];

export const SLOTS = ["09:00 AM – 10:00 AM", "10:00 AM – 11:00 AM", "11:00 AM – 12:00 PM", "02:00 PM – 03:00 PM", "03:00 PM – 04:00 PM", "04:00 PM – 05:00 PM"];

export const UNAVAILABLE = ["2025-12-25", "2025-12-26", "2026-01-01"];

// Open for consultations: that weekday is switched on and the date is not blocked.
export const isOpen = (iso: string, days: Day[] = WEEK, off: string[] = UNAVAILABLE) => days[(weekday(iso) + 6) % 7].on && !off.includes(iso);
