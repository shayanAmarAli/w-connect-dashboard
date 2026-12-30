"use client";

import Link from "next/link";
import { useState } from "react";
import { BalanceIcon, CalendarMonthIcon, CancelIcon, CheckCircleIcon, ListAltIcon, ScheduleIcon, VideocamIcon, VisibilityIcon } from "../icons";
import { type Appointment, dateParts, isUpcoming } from "./appointments-data";

import { Avatar, StatusChip } from "./ui";

// Appointments list with filter tabs (screen 35). Upcoming is soonest first; the others are most recent first.
const TABS = [
  { key: "upcoming", label: "Upcoming", icon: <ScheduleIcon size={20} />, match: isUpcoming },
  { key: "completed", label: "Completed", icon: <CheckCircleIcon size={20} className="text-[#14894a]" />, match: (a: Appointment) => a.status === "Completed" },
  { key: "cancelled", label: "Cancelled", icon: <CancelIcon size={20} className="text-[#d93636]" />, match: (a: Appointment) => a.status === "Cancelled" },
  { key: "all", label: "All Appointments", icon: <ListAltIcon size={20} />, match: () => true },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function AppointmentList({ appointments }: { appointments: Appointment[] }) {
  const [tab, setTab] = useState<TabKey>("upcoming");
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const rows = appointments
    .filter(current.match)
    .sort((a, b) => (tab === "upcoming" ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div role="group" aria-label="Filter appointments" className="flex flex-wrap gap-2 border-b border-line p-3">
        {TABS.map((t) => {
          const count = appointments.filter(t.match).length;
          const active = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold ${active ? "border-brand bg-brand text-white [&_svg]:text-white" : "border-line bg-white text-ink hover:border-brand"}`}
            >
              {t.icon}
              {t.label}
              {t.key !== "all" && ` (${count})`}
            </button>
          );
        })}
      </div>
      {rows.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted">No {current.label.toLowerCase()} appointments.</p>
      ) : (
        <ul className="px-3 pb-1">
          {rows.map((a) => (
            <Row key={a.id} a={a} />
          ))}
        </ul>
      )}
    </section>
  );
}

function Row({ a }: { a: Appointment }) {
  const d = dateParts(a.date);
  const href = `/advocate/appointments/${a.id}`;
  return (
    <li className="@container flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line px-1 py-3 last:border-0">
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
        {a.status === "Confirmed" && a.mode === "Video Call" && (
          <Link href={href} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
            <VideocamIcon size={18} /> Join Meeting
          </Link>
        )}
        {a.status === "Confirmed" ? (
          <Link href={href} className="inline-flex items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-brand px-3 py-1.5 font-heading text-sm font-bold text-brand hover:bg-mint">
            <CalendarMonthIcon size={18} /> Reschedule
          </Link>
        ) : (
          <Link href={href} className="inline-flex items-center justify-center gap-1.5 rounded-lg border-[1.5px] border-brand px-3 py-1.5 font-heading text-sm font-bold text-brand hover:bg-mint">
            <VisibilityIcon size={18} /> View Details
          </Link>
        )}
      </span>
    </li>
  );
}
