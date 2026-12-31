"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowForwardIcon, CalendarMonthIcon, CallIcon, GroupsIcon, ScheduleIcon, VideocamIcon } from "../icons";
import type { AvailabilityWindow } from "@/lib/api/practice";
import { Choice, MiniCalendar, Select } from "./availability";
import { clock, toMin, windowsOn } from "./availability-data";
import { type Month, addDays, longDay, monthEnd, monthOf } from "./calendar-data";
import { Card } from "./ui";

// Consultation Booking (screen 45). Its "My Upcoming Appointments" list is dropped in favour of a link to Appointments
// (design-variants B8). Bookable days and times follow the advocate's saved weekly hours (GET /availability/me).

const TYPES = [
  { label: "Video Call", icon: <VideocamIcon size={22} /> },
  { label: "In-Person", icon: <GroupsIcon size={22} /> },
  { label: "Phone Call", icon: <CallIcon size={22} /> },
];
const DURATIONS = [30, 45, 60];

// Start times every 30 minutes that fit inside one of that day's windows.
function startTimes(windows: AvailabilityWindow[], minutes: number) {
  return windows.flatMap((w) => {
    const out: number[] = [];
    for (let t = toMin(w.start); t + minutes <= toMin(w.end); t += 30) out.push(t);
    return out;
  });
}

// shortcut: Book Appointment has no backend for advocates (clients book on the website), so it keeps data-pending; post the
// booking once the API lets an advocate book for a client.
export function BookingForm({ windows, months, today }: { windows: AvailabilityWindow[]; months: Month[]; today: string }) {
  const dates: string[] = [];
  for (let d = today; d <= monthEnd(months[months.length - 1]); d = addDays(d, 1)) if (windowsOn(d, windows).length) dates.push(d);
  const [type, setType] = useState("Video Call");
  const [date, setDate] = useState(dates[0] ?? today);
  const [month, setMonth] = useState(monthOf(dates[0] ?? today, months));
  const [minutes, setMinutes] = useState(30);
  const [time, setTime] = useState(-1);
  const starts = startTimes(windowsOn(date, windows), minutes);
  const start = starts.includes(time) ? time : starts[0];
  const pick = (iso: string) => {
    setDate(iso);
    setMonth(monthOf(iso, months));
  };
  const heading = "mb-2 font-heading text-[15px] font-bold text-navy";

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Card icon={<CalendarMonthIcon size={26} />} title="Book a Consultation">
        <div className="flex flex-col gap-4 px-5 pt-2 pb-5">
          <div>
            <p id="booking-type" className={heading}>Select Consultation Type</p>
            <div role="radiogroup" aria-labelledby="booking-type" className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-2.5">
              {TYPES.map((t) => <Choice key={t.label} name="type" checked={type === t.label} onSelect={() => setType(t.label)}>{t.icon} {t.label}</Choice>)}
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p aria-hidden className={heading}>Select Date</p>
              <Select label="Select Date" value={date} onChange={pick} icon={<CalendarMonthIcon size={20} />} options={dates.length ? dates.map((d) => ({ value: d, label: longDay(d) })) : [{ value: today, label: "No available days" }]} />
            </div>
            <div>
              <p aria-hidden className={heading}>Select Time</p>
              <Select label="Select Time" value={String(start ?? "")} onChange={(v) => setTime(Number(v))} icon={<ScheduleIcon size={20} />} options={starts.length ? starts.map((t) => ({ value: String(t), label: `${clock(t)} – ${clock(t + minutes)}` })) : [{ value: "", label: "No times available" }]} />
            </div>
          </div>
          <div>
            <p id="booking-duration" className={heading}>Select Duration</p>
            <div role="radiogroup" aria-labelledby="booking-duration" className="grid grid-cols-[repeat(auto-fit,minmax(110px,1fr))] gap-2.5">
              {DURATIONS.map((m) => <Choice key={m} name="duration" checked={minutes === m} onSelect={() => setMinutes(m)}>{m} Minutes</Choice>)}
            </div>
          </div>
          <button type="button" data-pending="Booking appointments" className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep">
            <CalendarMonthIcon size={22} /> Book Appointment
          </button>
        </div>
      </Card>

      <Card icon={<CalendarMonthIcon size={26} />} title="Available Schedule">
        <div className="px-5 pt-2 pb-4">
          <MiniCalendar
            months={months}
            month={month}
            onMonth={setMonth}
            day={(iso, n) =>
              dates.includes(iso) ? (
                <button
                  type="button"
                  aria-pressed={iso === date}
                  aria-label={`${longDay(iso)}, available`}
                  onClick={() => pick(iso)}
                  className={`flex size-9 flex-col items-center justify-center rounded-full font-bold text-brand ${iso === date ? "bg-[#cfeedd]" : "hover:bg-mint"}`}
                >
                  {n}
                  {iso !== date && <span aria-hidden className="size-1 rounded-full bg-brand" />}
                </button>
              ) : (
                <span className="flex size-9 items-center justify-center text-muted/70">{n}<span className="sr-only">, unavailable</span></span>
              )
            }
          />
          <p className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-[13px] text-ink">
            <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-brand" /> Available</span>
            <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-[#cfeedd]" /> Selected</span>
            <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-[#dde3e0]" /> Unavailable</span>
          </p>
        </div>
      </Card>
    </div>
  );
}

// Stands in for the dropped "My Upcoming Appointments" list.
export function UpcomingAppointmentsLink() {
  return (
    <Link href="/advocate/appointments" className="flex items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-soft hover:border-brand">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-mint text-brand"><ScheduleIcon size={26} /></span>
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-lg font-bold text-navy">My Upcoming Appointments</span>
        <span className="text-sm text-body">View your upcoming appointments</span>
      </span>
      <ArrowForwardIcon size={22} className="shrink-0 text-brand" />
    </Link>
  );
}
