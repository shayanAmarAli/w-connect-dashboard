"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowForwardIcon,
  AttachFileIcon,
  BalanceIcon,
  BarChartIcon,
  CalendarMonthIcon,
  CallIcon,
  CheckCircleIcon,
  CloseIcon,
  DescriptionIcon,
  DownloadIcon,
  HistoryIcon,
  MicIcon,
  MoreVertIcon,
  ScheduleIcon,
  StarIcon,
  UploadIcon,
  VideocamIcon,
} from "../icons";

import { dateParts } from "../dashboard/appointments-data";
import { Avatar, Card, StatusChip, ViewAll } from "../dashboard/ui";
import { SITE } from "../site-url";
import { CANCELLED, NEXT_APPOINTMENT, PAST, UPCOMING, modeLabel } from "./appointments-data";
import { type Advocate, type ClientAppointment, findAdvocate, findBrief } from "./client-data";

// My Appointments (screen 15) and Consultations (16). Tabs and the Mute / Turn Off toggles work in the browser; End
// Call, uploads, downloads and the appointment menu need a backend and carry data-pending.

const outlinePill = "inline-flex items-center justify-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-mint";

export function Stars({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <p className="mt-1 flex flex-wrap items-center gap-1 text-[14px] text-ink">
      <span role="img" aria-label={`Rated ${rating} out of 5`} className="flex">
        {[1, 2, 3, 4, 5].map((n) => <StarIcon key={n} size={18} className={n <= Math.round(rating) ? "text-gold" : "text-line"} />)}
      </span>
      <span className="ml-1"><b className="font-semibold text-navy">{rating}</b> ({reviews} reviews)</span>
    </p>
  );
}

function AdvocateBlock({ advocate: a }: { advocate: Advocate }) {
  return (
    <div className="flex min-w-[220px] flex-1 items-center gap-4">
      <Avatar name={a.name} photo={a.photo} size={96} />
      <div className="min-w-0">
        <p className="font-heading text-lg font-bold text-navy">{a.name}</p>
        <p className="text-[14px] text-ink">Advocate – {a.city}</p>
        <Stars rating={a.rating} reviews={a.reviews} />
        <a href={`${SITE}/lawyers/${a.id}`} className={`${outlinePill} mt-2`}>
          View Profile <ArrowForwardIcon size={18} />
        </a>
      </div>
    </div>
  );
}

// ——— My Appointments (15) ———

const TABS = [
  { key: "upcoming", label: "Upcoming", icon: <CalendarMonthIcon size={20} />, list: UPCOMING },
  { key: "past", label: "Past Appointments", icon: <ScheduleIcon size={20} />, list: PAST },
  { key: "cancelled", label: "Cancelled", icon: <CloseIcon size={20} className="text-[#d93636]" />, list: CANCELLED },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function AppointmentTabs() {
  const [tab, setTab] = useState<TabKey>("upcoming");
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];

  return (
    <>
      <div role="group" aria-label="Filter appointments" className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${active ? "border-brand bg-brand text-white [&_svg]:text-white" : "border-line bg-white text-ink hover:border-brand"}`}
            >
              {t.icon}
              {t.label} ({t.list.length})
            </button>
          );
        })}
      </div>

      {current.list.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white px-5 py-10 text-center text-sm text-muted shadow-soft">No {current.label.toLowerCase()} appointments.</p>
      ) : tab === "upcoming" ? (
        current.list.map((a) => <UpcomingCard key={a.id} a={a} />)
      ) : (
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
          <ul className="px-4">{current.list.map((a) => <AppointmentRow key={a.id} a={a} />)}</ul>
        </section>
      )}

      {/* The mockup previews the latest past appointment under the upcoming one; View All opens the Past tab. */}
      {tab === "upcoming" && PAST.length > 0 && (
        <Card
          icon={<HistoryIcon size={26} />}
          title="Past Appointments"
          action={<button type="button" onClick={() => setTab("past")} className={outlinePill}>View All <ArrowForwardIcon size={18} /></button>}
        >
          <ul className="px-4"><AppointmentRow a={PAST[0]} /></ul>
        </Card>
      )}
    </>
  );
}

// shortcut: the "more" menu (reschedule, cancel) is not designed or wired, so it carries data-pending; add it with the
// appointments API.
function UpcomingCard({ a }: { a: ClientAppointment }) {
  const adv = findAdvocate(a.advocateId);
  const d = dateParts(a.date);
  if (!adv) return null;
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <StatusChip status={a.status} />
        <button type="button" aria-label="More actions" data-pending="More actions" className="flex size-9 items-center justify-center rounded-full text-ink hover:bg-mint">
          <MoreVertIcon size={22} />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-8 gap-y-5">
        <AdvocateBlock advocate={adv} />
        <ul className="flex min-w-[210px] flex-1 flex-col gap-3 text-[14px] text-body">
          <li className="flex items-start gap-3">
            <CalendarMonthIcon size={24} className="shrink-0 text-brand" />
            <span><b className="block font-heading text-[16px] text-navy">{d.long}</b>{d.weekday}</span>
          </li>
          <li className="flex items-start gap-3">
            <ScheduleIcon size={24} className="shrink-0 text-brand" />
            <b className="font-heading text-[16px] text-navy">{a.start} – {a.end}</b>
          </li>
          <li className="flex items-start gap-3">
            <VideocamIcon size={24} className="shrink-0 text-brand" />
            <b className="font-heading text-[16px] text-navy">{modeLabel(a)}</b>
          </li>
        </ul>
        <div className="min-w-[220px] flex-1">
          <h3 className="font-heading text-[16px] font-bold text-navy">Meeting Details</h3>
          {a.mode === "Video Call" ? (
            <>
              <p className="mt-1 text-[14px] text-ink">Your meeting link will be available 30 minutes before the appointment.</p>
              <Link href="/client/consultations" className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep">
                <VideocamIcon size={20} /> Join Meeting <ArrowForwardIcon size={18} />
              </Link>
            </>
          ) : (
            <p className="mt-1 text-[14px] text-ink">In-person consultation in {adv.city}.</p>
          )}
        </div>
      </div>
    </article>
  );
}

const NOTE = { Confirmed: "Consultation confirmed.", Completed: "Consultation completed successfully.", Cancelled: "Appointment cancelled." } as const;

// One past or cancelled appointment. On Consultations (16) the row drops the rating and adds the summary download.
// shortcut: the summary download has no backend yet (data-pending); wire it to the consultations API.
function AppointmentRow({ a, consultation = false }: { a: ClientAppointment; consultation?: boolean }) {
  const adv = findAdvocate(a.advocateId);
  const d = dateParts(a.date);
  if (!adv) return null;
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line py-4 last:border-0">
      <span className="flex min-w-[220px] flex-1 items-center gap-3.5">
        <Avatar name={adv.name} photo={adv.photo} size={consultation ? 56 : 72} />
        <span className="min-w-0">
          <span className="block font-heading text-[16px] font-bold text-navy">{adv.name}</span>
          <span className="block text-[13px] text-body">Advocate – {adv.city}</span>
          {!consultation && <Stars rating={adv.rating} reviews={adv.reviews} />}
        </span>
      </span>
      <span className="flex w-[180px] flex-col gap-1.5 text-[14px] text-ink">
        <span className="flex items-center gap-2"><CalendarMonthIcon size={18} className="text-brand" /> {d.long} · {d.weekday}</span>
        <span className="flex items-center gap-2"><ScheduleIcon size={18} className="text-brand" /> {a.start} – {a.end}</span>
      </span>
      <span className="flex w-[200px] flex-col items-start gap-1">
        <StatusChip status={a.status} />
        <span className="text-[13px] text-body">{consultation ? "Consultation completed" : NOTE[a.status]}</span>
      </span>
      <span className="flex items-center gap-2">
        {a.briefId && (
          <Link href={`/client/briefs/${a.briefId}`} className={outlinePill}>
            View Details <ArrowForwardIcon size={18} />
          </Link>
        )}
        {consultation && (
          <button type="button" aria-label={`Download consultation summary with ${adv.name}`} data-pending="Downloads" className="flex size-9 items-center justify-center rounded-full bg-mint text-brand hover:bg-mint-strong">
            <DownloadIcon size={20} />
          </button>
        )}
      </span>
    </li>
  );
}

export function AppointmentSummary() {
  const rows = [
    { label: "Upcoming", value: UPCOMING.length, icon: <CalendarMonthIcon size={22} className="text-brand" /> },
    { label: "Completed", value: PAST.length, icon: <CheckCircleIcon size={22} className="text-[#14894a]" /> },
    { label: "Cancelled", value: CANCELLED.length, icon: <CloseIcon size={22} className="text-[#d93636]" /> },
  ];
  return (
    <Card icon={<BarChartIcon size={26} />} title="Appointment Summary">
      <dl className="px-5 pb-3">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center gap-3 border-b border-line py-3 text-[15px] last:border-0">
            {r.icon}
            <dt className="flex-1 text-ink">{r.label}</dt>
            <dd className="font-heading text-lg font-bold text-navy">{r.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function BookConsultationCard({ title, text }: { title: string; text: string }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-line bg-linear-to-br from-[#f4faf6] to-[#dff0e6] p-5 shadow-soft">
      <BalanceIcon size={110} className="pointer-events-none absolute -right-2 bottom-1 hidden text-gold/70 sm:block" />
      <div className="relative sm:pr-28">
        <h2 className="font-heading text-xl font-bold text-navy">{title}</h2>
        <p className="mt-1 text-sm text-ink">{text}</p>
        <a href={`${SITE}/book-consultation`} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep">
          Book Now <ArrowForwardIcon size={18} />
        </a>
      </div>
    </section>
  );
}

// ——— Consultations (16) ———

// The upcoming confirmed appointment; it is not live yet, so the card says "Next Consultation" rather than faking a call.
// shortcut: the timer is static, Mute / Turn Off only toggle in the page and End Call carries data-pending; drive them
// from the video session once calls are wired.
export function NextConsultation() {
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const a = NEXT_APPOINTMENT;
  const adv = a && findAdvocate(a.advocateId);
  if (!a || !adv) {
    return (
      <section className="rounded-2xl border border-line bg-white p-8 text-center shadow-soft">
        <p className="text-sm text-muted">You have no upcoming consultations.</p>
        <a href={`${SITE}/book-consultation`} className={`${outlinePill} mt-3`}>Book a Consultation <ArrowForwardIcon size={18} /></a>
      </section>
    );
  }
  const brief = a.briefId ? findBrief(a.briefId) : undefined;
  const control = "flex flex-col items-center gap-1 text-[13px] text-ink";
  const toggle = "relative flex size-12 items-center justify-center rounded-full";
  const toggleOn = "bg-mint text-brand hover:bg-mint-strong";
  const toggleOff = "bg-[#fdecea] text-[#d93636] hover:bg-[#fbd9d5]";
  // No mic-off / camera-off glyphs in the icon set, so the "off" state draws a slash over the icon.
  const slash = <span aria-hidden className="absolute h-0.5 w-8 rotate-45 rounded-full bg-current" />;
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand px-3 py-1 text-[13px] font-semibold text-white">
          <span aria-hidden className="size-2 rounded-full bg-[#5ee08f]" /> Next Consultation
        </span>
        <span className="text-[14px] text-body">{dateParts(a.date).long} · {a.start} – {a.end}</span>
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-6">
        <AdvocateBlock advocate={adv} />
        <div className="flex min-w-[200px] flex-col items-center">
          <p className="flex items-center gap-2 font-heading text-3xl font-extrabold text-navy">
            <ScheduleIcon size={30} className="text-brand" /> 00:00
          </p>
          <p className="text-[14px] text-body">Consultation Time</p>
          <div className="mt-3 flex gap-5">
            <button type="button" onClick={() => setMuted(!muted)} className={control}>
              <span className={`${toggle} ${muted ? toggleOff : toggleOn}`}><MicIcon size={24} />{muted && slash}</span>
              {muted ? "Unmute" : "Mute"}
            </button>
            <button type="button" onClick={() => setCameraOff(!cameraOff)} className={control}>
              <span className={`${toggle} ${cameraOff ? toggleOff : toggleOn}`}><VideocamIcon size={24} />{cameraOff && slash}</span>
              {cameraOff ? "Turn On" : "Turn Off"}
            </button>
            <button type="button" data-pending="Ending calls" className={control}>
              <span className="flex size-12 items-center justify-center rounded-full bg-[#e53935] text-white hover:bg-[#c62828]"><CallIcon size={24} className="rotate-[135deg]" /></span>
              End Call
            </button>
          </div>
        </div>
        <div className="min-w-[200px] flex-1">
          <h3 className="flex items-center gap-2 font-heading text-[16px] font-bold text-navy">
            <DescriptionIcon size={22} className="text-brand" /> Case Details
          </h3>
          <p className="mt-2 font-heading font-bold text-navy">{a.topic}</p>
          {brief && <p className="text-[14px] text-ink">{brief.summary}</p>}
        </div>
      </div>
    </section>
  );
}

// shortcut: Upload File has no backend yet (data-pending); wire it to the documents API with a file picker.
export function NeedDocuments() {
  return (
    <section className="rounded-2xl border border-line bg-linear-to-br from-[#f4faf6] to-[#dff0e6] p-5 shadow-soft">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-navy">
        <AttachFileIcon size={26} className="text-brand" /> Need Documents?
      </h2>
      <p className="mt-1 text-sm text-ink">Share files during the call.</p>
      <button type="button" data-pending="Uploads" className={`${outlinePill} mt-3 bg-white/70 py-2`}>
        <UploadIcon size={18} /> Upload File
      </button>
    </section>
  );
}

export function PastConsultations() {
  return (
    <Card icon={<HistoryIcon size={26} />} title="Past Consultations" action={<ViewAll href="/client/appointments" />}>
      {PAST.length === 0 ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">No past consultations yet.</p>
      ) : (
        <ul className="px-4">{PAST.map((a) => <AppointmentRow key={a.id} a={a} consultation />)}</ul>
      )}
    </Card>
  );
}
