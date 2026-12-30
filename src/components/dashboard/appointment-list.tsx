"use client";

import Link from "next/link";
import { useState } from "react";
import { BalanceIcon, CalendarMonthIcon, CancelIcon, CheckCircleIcon, ListAltIcon, ScheduleIcon, TodayIcon, VideocamIcon, VisibilityIcon } from "../icons";
import { type Appointment, dateParts, isUpcoming } from "./appointments-data";

import { Avatar, StatusChip } from "./ui";

// Appointments list with filter tabs (screen 35). Upcoming is soonest first; the others are most recent first.
const TABS = [
  { key: "upcoming", label: "Upcoming", short: "Upcoming", icon: <ScheduleIcon size={20} />, match: isUpcoming },
  { key: "completed", label: "Completed", short: "Completed", icon: <CheckCircleIcon size={20} className="text-[#14894a]" />, match: (a: Appointment) => a.status === "Completed" },
  { key: "cancelled", label: "Cancelled", short: "Cancelled", icon: <CancelIcon size={20} className="text-[#d93636]" />, match: (a: Appointment) => a.status === "Cancelled" },
  { key: "all", label: "All Appointments", short: "All", icon: <ListAltIcon size={20} />, match: () => true },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function AppointmentList({ appointments }: { appointments: Appointment[] }) {
  const [tab, setTab] = useState<TabKey>("upcoming");
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const rows = appointments
    .filter(current.match)
    .sort((a, b) => (tab === "upcoming" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));

  // Phones (below md): a four-column count switcher (equal columns from 360px; under that each fits its label) and one card
  // per appointment on the page background.
  // From md: the mockup's pill tabs and rows inside one card.
  return (
    <section className="flex flex-col gap-3 md:block md:overflow-hidden md:rounded-2xl md:border md:border-line md:bg-white md:shadow-soft">
      <div role="group" aria-label="Filter appointments" className="flex gap-1 rounded-2xl border border-line bg-white p-1.5 shadow-soft md:flex-wrap md:gap-2 md:rounded-none md:border-0 md:border-b md:p-3 md:shadow-none">
        {TABS.map((t) => {
          const count = appointments.filter(t.match).length;
          const active = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(t.key)}
              className={`flex flex-auto flex-col items-center rounded-xl px-1 py-2 text-[13px] font-semibold min-[360px]:flex-1 md:inline-flex md:flex-none md:flex-row md:gap-2 md:border md:px-4 md:text-sm ${active ? "bg-brand text-white md:border-brand [&_svg]:text-white" : "text-ink hover:bg-mint md:border-line md:bg-white md:hover:border-brand md:hover:bg-white"}`}
            >
              <span className="font-heading text-lg leading-tight font-extrabold md:hidden">{count}</span>
              <span className="md:hidden">{t.short}</span>
              <span className="hidden items-center gap-2 md:inline-flex">
                {t.icon}
                {t.label}
                {t.key !== "all" && ` (${count})`}
              </span>
            </button>
          );
        })}
      </div>
      {rows.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white px-5 py-10 text-center text-sm text-muted md:rounded-none md:border-0">No {current.label.toLowerCase()} appointments.</p>
      ) : (
        <ul className="flex flex-col gap-3 md:block md:px-3 md:pb-1">
          {rows.map((a) => (
            <Row key={a.id} a={a} />
          ))}
        </ul>
      )}
    </section>
  );
}

// Join Meeting (confirmed video calls), then Reschedule (confirmed) or View Details; shared by both layouts.
function Actions({ a, phone }: { a: Appointment; phone?: boolean }) {
  const href = `/advocate/appointments/${a.id}`;
  const size = phone ? "rounded-xl px-3 py-2.5 text-[15px]" : "rounded-lg px-3 py-1.5 text-sm";
  return (
    <>
      {a.status === "Confirmed" && a.mode === "Video Call" && (
        <Link href={href} className={`inline-flex items-center justify-center gap-1.5 bg-brand font-heading font-bold text-white hover:bg-brand-deep ${size}`}>
          <VideocamIcon size={phone ? 20 : 18} /> Join Meeting
        </Link>
      )}
      {a.status === "Confirmed" ? (
        <Link href={href} className={`inline-flex items-center justify-center gap-1.5 border-[1.5px] border-brand font-heading font-bold text-brand hover:bg-mint ${size}`}>
          {!phone && <CalendarMonthIcon size={18} />} Reschedule
        </Link>
      ) : (
        <Link href={href} className={`inline-flex items-center justify-center gap-1.5 border-[1.5px] border-brand font-heading font-bold text-brand hover:bg-mint ${size}`}>
          {!phone && <VisibilityIcon size={18} />} View Details
        </Link>
      )}
    </>
  );
}

function Row({ a }: { a: Appointment }) {
  const d = dateParts(a.date);
  return (
    <li className="border-line md:border-b md:last:border-0">
      {/* Phone card: who and status, a mint date/time strip, then full-width actions. */}
      <div className="rounded-2xl border border-line bg-white p-4 shadow-soft md:hidden">
        {/* On the narrowest phones the chip and the second button drop to their own lines rather than squeeze the name. */}
        <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
          <Avatar name={a.client.name} photo={a.client.photo} size={56} />
          <div className="min-w-[7.5rem] flex-1">
            <p className="font-heading text-[17px] font-bold text-navy">{a.client.name}</p>
            <p className="text-sm text-body">{a.area}</p>
          </div>
          <span className="ml-auto"><StatusChip status={a.status} /></span>
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-[#eef7f1] px-3 py-2.5 text-sm text-ink">
          <span className="flex items-center gap-1.5 font-semibold text-navy"><TodayIcon size={18} className="text-brand" /> {d.weekday}, {d.month} {d.day}</span>
          <span className="flex items-center gap-1.5"><ScheduleIcon size={18} className="text-brand" /> {a.start} – {a.end}</span>
        </p>
        <div className="mt-3 flex flex-wrap gap-2 *:flex-1 *:whitespace-nowrap">
          <Actions a={a} phone />
        </div>
      </div>
      {/* From md: the mockup's row. */}
      <div className="@container hidden flex-wrap items-center gap-x-5 gap-y-3 px-1 py-3 md:flex">
        <span className="flex w-[68px] shrink-0 flex-col items-center rounded-xl bg-[#eef7f1] py-2 leading-tight text-navy">
          <span className="text-sm font-semibold">{d.month}</span>
          <span className="font-heading text-2xl font-extrabold">{d.day}</span>
          <span className="text-sm">{d.weekday}</span>
        </span>
        <span className="flex min-w-[220px] flex-1 items-center gap-3.5">
          <Avatar name={a.client.name} photo={a.client.photo} size={64} />
          <span className="min-w-0 space-y-0.5">
            <span className="block font-heading text-[17px] font-bold text-navy">{a.client.name}</span>
            <span className="flex items-center gap-1.5 text-[13px] text-body"><BalanceIcon size={15} className="text-muted" /> {a.area}</span>
            <span className="flex items-center gap-1.5 text-[13px] text-ink"><ScheduleIcon size={15} className="text-brand" /> {a.start} – {a.end}</span>
          </span>
        </span>
        <StatusChip status={a.status} />
        {/* Narrow card (container query): the buttons take their own row, side by side. Wide card: a column on the right. */}
        <span className="flex w-full gap-2 *:flex-1 *:whitespace-nowrap @min-[640px]:w-[150px] @min-[640px]:flex-col">
          <Actions a={a} />
        </span>
      </div>
    </li>
  );
}
