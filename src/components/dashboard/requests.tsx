"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowForwardIcon,
  BalanceIcon,
  BoltIcon,
  CalendarMonthIcon,
  CallIcon,
  ChatIcon,
  CheckCircleIcon,
  CheckIcon,
  CloseIcon,
  DescriptionIcon,
  GroupsIcon,
  InboxIcon,
  InfoIcon,
  LightbulbIcon,
  LocationOnIcon,
  MailIcon,
  ScheduleIcon,
  VideocamIcon,
  VisibilityIcon,
} from "../icons";
import { type Appointment, dateParts } from "./appointments-data";

import { findCase } from "./sample-data";
import { Avatar, Card, Chip, StatusChip } from "./ui";

// Consultation Requests (pending appointments; design-variants B9): the list in Appointments' row style (35), and the
// full review page New Consultation Request (53). Client-side only for the notes counter.

export function RequestList({ requests }: { requests: Appointment[] }) {
  return (
    <Card icon={<InboxIcon size={26} />} title={`Pending Requests (${requests.length})`}>
      {requests.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted">No pending consultation requests.</p>
      ) : (
        <ul className="px-3 pb-1">
          {requests.map((a) => {
            const d = dateParts(a.date);
            return (
              <li key={a.id} className="@container flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line px-1 py-3 last:border-0">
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
                    <span className="block text-[13px] text-body">Received {a.bookedAt}</span>
                  </span>
                </span>
                <StatusChip status={a.status} />
                {/* Full width when the card is too narrow for one row (container query); the label never wraps. */}
                <span className="flex w-full flex-col gap-2 @min-[640px]:w-auto">
                  <Link href={`/advocate/requests/${a.id}`} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 font-heading text-sm font-bold whitespace-nowrap text-white hover:bg-brand-deep">
                    <VisibilityIcon size={18} /> Review Request
                  </Link>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

// ——— New Consultation Request (53) ———

export function RequestClient({ a }: { a: Appointment }) {
  const c = a.client;
  return (
    <Card icon={<GroupsIcon size={26} />} title="Client Information">
      <div className="flex flex-wrap items-center gap-5 px-5 pt-2 pb-5">
        <Avatar name={c.name} photo={c.photo} size={128} />
        <div className="min-w-[200px] flex-1 space-y-1.5 text-[15px] text-ink">
          <p className="flex items-center gap-1.5 font-heading text-xl font-bold text-navy">
            {c.name} <CheckCircleIcon size={22} className="text-[#14894a]" />
          </p>
          <p className="flex items-center gap-2 break-all"><MailIcon size={18} className="shrink-0 text-brand" /> {c.email}</p>
          <p className="flex items-center gap-2"><CallIcon size={18} className="text-brand" /> {c.phone}</p>
          <p className="flex items-center gap-2"><LocationOnIcon size={18} className="text-brand" /> {c.city}, Pakistan</p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <Chip tone="green" icon={<span aria-hidden className="size-2 rounded-full bg-[#14894a]" />}>New Request</Chip>
          <p className="flex items-start gap-2 text-sm text-ink">
            <ScheduleIcon size={20} className="shrink-0 text-brand" />
            <span>Received<br />{a.bookedAt}</span>
          </p>
        </div>
      </div>
    </Card>
  );
}

export function ConsultationDetails({ a }: { a: Appointment }) {
  const d = dateParts(a.date);
  const weekday = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long" }).format(new Date(`${a.date}T00:00:00Z`));
  const cols = [
    { icon: <CalendarMonthIcon size={24} />, label: "Date", value: d.long, note: `(${weekday})` },
    { icon: <ScheduleIcon size={24} />, label: "Time", value: `${a.start} – ${a.end}`, note: `(${a.minutes} Minutes)` },
    {
      icon: a.mode === "Video Call" ? <VideocamIcon size={24} /> : <LocationOnIcon size={24} />,
      label: "Type",
      value: a.mode,
      note: a.mode === "Video Call" ? <Chip tone="blue">Online</Chip> : null,
    },
  ];
  return (
    <Card icon={<BalanceIcon size={26} />} title="Consultation Details">
      <div className="grid grid-cols-1 gap-4 px-5 pt-2 pb-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line">
        {cols.map((col) => (
          <div key={col.label} className="flex items-start gap-3 sm:px-4 sm:first:pl-0">
            <span className="mt-0.5 text-brand">{col.icon}</span>
            <div className="text-[15px] text-ink">
              <p className="text-body">{col.label}</p>
              <p className="font-heading font-bold text-navy">{col.value}</p>
              <div className="mt-0.5 text-sm">{col.note}</div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// Only when the request belongs to an existing case; a first consultation has none yet.
export function RequestCaseDetails({ a }: { a: Appointment }) {
  const c = a.caseId ? findCase(a.caseId) : undefined;
  if (!c) return null;
  return (
    <Card icon={<DescriptionIcon size={26} />} title="Case Details">
      <dl className="grid grid-cols-[auto_1fr] gap-x-8 px-5 pt-1 pb-4 text-[15px] text-ink [&>*]:border-b [&>*]:border-line [&>*]:py-2.5 [&>:nth-last-child(-n+2)]:border-0">
        <dt>Case Type:</dt>
        <dd>{c.type}</dd>
        <dt>Case Reference:</dt>
        <dd><Link href={`/advocate/cases/${c.id}`} className="text-brand hover:underline">{c.ref}</Link></dd>
        <dt>Description:</dt>
        <dd>{c.summary}</dd>
      </dl>
    </Card>
  );
}

// shortcut: Accept, Decline and Suggest Another Time have no backend (data-pending shows a notice); wire them to the
// appointments API (each with a confirm step, and a slot picker for Suggest Another Time).
export function TakeAction() {
  const tile = "flex flex-col items-center justify-center gap-1.5 rounded-2xl px-2 py-4 text-center font-heading text-[15px] leading-tight font-bold";
  return (
    <Card icon={<BoltIcon size={26} />} title="Take Action">
      <div className="flex flex-col gap-3 px-5 pt-2 pb-5">
        <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-3">
          <button type="button" data-pending="Accepting requests" className={`${tile} bg-brand text-white hover:bg-brand-deep`}>
            <CheckIcon size={28} /> Accept Request
          </button>
          <button type="button" data-pending="Declining requests" className={`${tile} border-[1.5px] border-[#e98b8b] bg-[#fdf1f1] text-[#c62828] hover:bg-[#fdeaea]`}>
            <CloseIcon size={28} /> Decline Request
          </button>
          <button type="button" data-pending="Suggesting times" className={`${tile} border-[1.5px] border-brand text-navy hover:bg-mint`}>
            <CalendarMonthIcon size={28} className="text-brand" /> Suggest Another Time
          </button>
        </div>
        <Link href="/advocate/messages" className="flex w-full items-center justify-center gap-2 rounded-2xl border-[1.5px] border-brand py-3 font-heading text-[16px] font-bold text-navy hover:bg-mint">
          <ChatIcon size={22} className="text-brand" /> Message Client
        </Link>
      </div>
    </Card>
  );
}

const NOTE_MAX = 500;

// shortcut: the note is not sent (no backend); send it with the Accept/Decline/Suggest action when that is wired.
export function RequestNotes() {
  const [note, setNote] = useState("");
  return (
    <Card icon={<InfoIcon size={26} />} title="Additional Notes (Optional)">
      <div className="px-5 pt-2 pb-4">
        <label htmlFor="request-note" className="sr-only">Note for the client</label>
        <textarea
          id="request-note"
          rows={4}
          maxLength={NOTE_MAX}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add a note for the client..."
          className="w-full resize-y rounded-xl border border-line px-4 py-3 text-[15px] text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <p className="mt-1 text-right text-sm text-body" aria-live="polite">{note.length} / {NOTE_MAX}</p>
      </div>
    </Card>
  );
}

export function QuickTip() {
  return (
    <section className="flex items-start gap-4 rounded-2xl border border-line bg-linear-to-br from-[#f4faf6] to-[#dff0e6] p-5 shadow-soft">
      <LightbulbIcon size={34} className="shrink-0 text-brand" />
      <div>
        <h2 className="font-heading text-lg font-bold text-navy">Quick Tip</h2>
        <p className="mt-1 text-[15px] text-ink">You can suggest an alternative time if you are unavailable at the requested slot.</p>
        <Link href="/advocate/availability" className="mt-3 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand bg-white/70 px-5 py-2 font-heading text-sm font-bold text-brand hover:bg-white">
          Learn More <ArrowForwardIcon size={18} />
        </Link>
      </div>
    </section>
  );
}
