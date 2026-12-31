"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPkr, formatTime } from "@/lib/format";
import { CancelIcon, CheckCircleIcon, ListAltIcon, PaidIcon, ScheduleIcon, TodayIcon, VisibilityIcon } from "../icons";
import { PersonPhoto } from "../person-photo";
import { Pager, usePage } from "./pager";
import { type Appointment, ConsultationChip, MODE_LABEL, endOf, instantParts, isCancelled, isDone, isUpcoming } from "./consultation-status";

// Appointments list with filter tabs (screen 35), from GET /consultations/assigned. Upcoming is soonest first; the others
// are most recent first.
const TABS = [
  { key: "upcoming", label: "Upcoming", short: "Upcoming", icon: <ScheduleIcon size={20} />, match: isUpcoming },
  { key: "completed", label: "Completed", short: "Completed", icon: <CheckCircleIcon size={20} className="text-[#14894a]" />, match: isDone },
  { key: "cancelled", label: "Cancelled", short: "Cancelled", icon: <CancelIcon size={20} className="text-[#d93636]" />, match: isCancelled },
  { key: "all", label: "All Appointments", short: "All", icon: <ListAltIcon size={20} />, match: () => true },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function AppointmentList({ appointments }: { appointments: Appointment[] }) {
  const [tab, setTab] = useState<TabKey>("upcoming");
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const rows = appointments
    .filter(current.match)
    .sort((a, b) => (tab === "upcoming" ? a.scheduledAt.localeCompare(b.scheduledAt) : b.scheduledAt.localeCompare(a.scheduledAt)));
  const { page, pages, setPage, shown, from } = usePage(rows, 10);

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
              onClick={() => {
                setTab(t.key);
                setPage(1);
              }}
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
          {shown.map((a) => (
            <Row key={a.id} a={a} />
          ))}
        </ul>
      )}
      {pages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 md:border-t md:border-line md:px-4 md:py-3">
          <Pager page={page} pages={pages} onPage={setPage} label="Appointment pages" />
          <p className="text-sm text-ink">Showing {from}–{from + shown.length - 1} of {rows.length} appointments</p>
        </div>
      )}
    </section>
  );
}

// shortcut: video meetings aren't built yet (the backend's meeting endpoint is reserved for later), so rows link to the
// details page only; add Join Meeting there once the meeting room exists.
function Actions({ a, phone }: { a: Appointment; phone?: boolean }) {
  const size = phone ? "rounded-xl px-3 py-2.5 text-[15px]" : "rounded-lg px-3 py-1.5 text-sm";
  return (
    <Link href={`/advocate/appointments/${a.id}`} className={`inline-flex items-center justify-center gap-1.5 border-[1.5px] border-brand font-heading font-bold text-brand hover:bg-mint ${size}`}>
      {!phone && <VisibilityIcon size={18} />} View Details
    </Link>
  );
}

function Row({ a }: { a: Appointment }) {
  const d = instantParts(a.scheduledAt);
  const time = `${formatTime(a.scheduledAt)} – ${formatTime(endOf(a.scheduledAt))}`;
  return (
    <li className="border-line md:border-b md:last:border-0">
      {/* Phone card: who and status, a mint date/time strip, then full-width actions. */}
      <div className="rounded-2xl border border-line bg-white p-4 shadow-soft md:hidden">
        {/* On the narrowest phones the chip and the second button drop to their own lines rather than squeeze the name. */}
        <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
          <PersonPhoto name={a.clientName} photoUrl={a.clientPhotoUrl} px={56} className="size-14 rounded-full" />
          <div className="min-w-[7.5rem] flex-1">
            <p className="font-heading text-[17px] font-bold text-navy">{a.clientName}</p>
            <p className="text-sm text-body">{MODE_LABEL[a.mode]}</p>
          </div>
          <span className="ml-auto"><ConsultationChip status={a.status} /></span>
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-[#eef7f1] px-3 py-2.5 text-sm text-ink">
          <span className="flex items-center gap-1.5 font-semibold text-navy"><TodayIcon size={18} className="text-brand" /> {d.weekday}, {d.month} {d.day}</span>
          <span className="flex items-center gap-1.5"><ScheduleIcon size={18} className="text-brand" /> {time}</span>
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
          <PersonPhoto name={a.clientName} photoUrl={a.clientPhotoUrl} px={64} className="size-16 rounded-full" />
          <span className="min-w-0 space-y-0.5">
            <span className="block font-heading text-[17px] font-bold text-navy">{a.clientName}</span>
            <span className="flex items-center gap-1.5 text-[13px] text-body"><PaidIcon size={15} className="text-muted" /> {MODE_LABEL[a.mode]} · {formatPkr(a.feePkr)}</span>
            <span className="flex items-center gap-1.5 text-[13px] text-ink"><ScheduleIcon size={15} className="text-brand" /> {time}</span>
          </span>
        </span>
        <ConsultationChip status={a.status} />
        {/* Narrow card (container query): the button takes its own row. Wide card: a column on the right. */}
        <span className="flex w-full gap-2 *:flex-1 *:whitespace-nowrap @min-[640px]:w-[150px] @min-[640px]:flex-col">
          <Actions a={a} />
        </span>
      </div>
    </li>
  );
}
