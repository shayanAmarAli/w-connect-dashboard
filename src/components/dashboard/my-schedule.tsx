"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowForwardIcon, CalendarMonthIcon, ChevronLeftIcon, ChevronRightIcon } from "../icons";
import { APPOINTMENTS, type Status } from "./appointments-data";
import { Card } from "./ui";

// Appointments (35) month view. Days with a confirmed appointment are Booked, days with an unanswered request are Pending.
// shortcut: pages between Nov 2025 and Jan 2026, the months around the sample data; take the range from the appointments API.
const MONTHS: [year: number, month: number][] = [[2025, 10], [2025, 11], [2026, 0]];
const nav = "rounded-full p-1 text-ink hover:bg-mint disabled:opacity-30 disabled:hover:bg-transparent";

export function MySchedule() {
  const [index, setIndex] = useState(1); // December 2025, the sample "today"
  const [year, month] = MONTHS[index];
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}-`;
  const days = (status: Status) => new Set(APPOINTMENTS.filter((a) => a.status === status && a.date.startsWith(prefix)).map((a) => Number(a.date.slice(8))));
  const booked = days("Confirmed");
  const pending = days("Pending");
  const first = new Date(Date.UTC(year, month, 1));
  const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const monthName = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long" }).format(first);
  const cells: (number | null)[] = [...Array(first.getUTCDay()).fill(null), ...Array.from({ length }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  return (
    <Card icon={<CalendarMonthIcon size={26} />} title="My Schedule" action={<Link href="/advocate/calendar" className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline">View Full Calendar <ArrowForwardIcon size={18} /></Link>}>
      <div className="px-5 pt-2 pb-4">
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Previous month" disabled={index === 0} onClick={() => setIndex(index - 1)} className={nav}><ChevronLeftIcon size={22} /></button>
          <p aria-live="polite" className="font-heading text-lg font-bold text-navy">{monthName} {year}</p>
          <button type="button" aria-label="Next month" disabled={index === MONTHS.length - 1} onClick={() => setIndex(index + 1)} className={nav}><ChevronRightIcon size={22} /></button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-y-1.5 text-center text-sm">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span key={d} className="pb-1 font-medium text-ink">{d}</span>)}
          {cells.map((day, i) => (
            <span key={i} className="flex justify-center">
              {day && (
                <span
                  className={`flex size-9 items-center justify-center rounded-full ${booked.has(day) ? "bg-brand font-bold text-white" : pending.has(day) ? "bg-[#cfeedd] font-bold text-brand" : "text-ink"}`}
                  aria-label={booked.has(day) ? `${monthName} ${day}, booked` : pending.has(day) ? `${monthName} ${day}, pending request` : undefined}
                >
                  {day}
                </span>
              )}
            </span>
          ))}
        </div>
        <p className="mt-3 flex justify-center gap-5 text-[13px] text-ink">
          <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-brand" /> Booked</span>
          <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-[#cfeedd]" /> Pending</span>
        </p>
      </div>
    </Card>
  );
}
