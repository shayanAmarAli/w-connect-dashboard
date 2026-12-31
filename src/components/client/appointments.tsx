"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { formatTime, pktDay } from "@/lib/format";
import {
  ArrowForwardIcon,
  AttachFileIcon,
  BalanceIcon,
  BarChartIcon,
  CalendarMonthIcon,
  CallIcon,
  CheckCircleIcon,
  CloseIcon,
  DownloadIcon,
  HistoryIcon,
  LocationOnIcon,
  MicIcon,
  RateReviewIcon,
  ScheduleIcon,
  StarIcon,
  UploadIcon,
  VideocamIcon,
} from "../icons";
import { dateParts } from "../dashboard/appointments-data";
import { Card, StatusChip, ViewAll } from "../dashboard/ui";
import { PersonPhoto } from "../person-photo";
import { SITE } from "../site-url";
import { reach } from "../reach";
import { type ClientAppointment, modeLabel } from "./appointments-data";
import { cancelConsultation, confirmConsultation } from "./client-actions";

// My Appointments (screen 15) and Consultations (16), from GET /consultations/me (appointments-data.ts groups them).
// Cancel and "Confirm it happened" call the API; tabs and the Mute / Turn Off toggles work in the browser. Joining a
// video call, End Call, uploads and downloads have no backend yet and carry data-pending.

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

const when = (a: ClientAppointment) => dateParts(pktDay(a.scheduledAt));
const modeIcon = (a: ClientAppointment, size: number) =>
  a.mode === "video" ? <VideocamIcon size={size} /> : a.mode === "phone" ? <CallIcon size={size} /> : <LocationOnIcon size={size} />;

function AdvocateBlock({ a }: { a: ClientAppointment }) {
  const name = a.lawyer?.name ?? a.lawyerName ?? "Advocate";
  return (
    <div className="flex min-w-[220px] flex-1 items-center gap-4">
      <PersonPhoto name={name} photoUrl={a.lawyer?.photoUrl ?? a.lawyerPhotoUrl} px={96} className="size-24 rounded-full" />
      <div className="min-w-0">
        <p className="font-heading text-lg font-bold text-navy">{name}</p>
        {a.lawyer && <p className="text-[14px] text-ink">Advocate – {a.lawyer.city}</p>}
        {a.lawyer && <Stars rating={a.lawyer.rating} reviews={a.lawyer.reviews} />}
        {a.lawyerId && (
          <a href={`${SITE}/lawyers/${a.lawyerId}`} className={`${outlinePill} mt-2`}>
            View Profile <ArrowForwardIcon size={18} />
          </a>
        )}
      </div>
    </div>
  );
}

// Cancel / Confirm for one consultation. Each waits for the API and shows its error; the page refreshes on success.
function ConsultationActions({ a }: { a: ClientAppointment }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!a.canCancel && !a.canConfirm) return null;
  const act = (call: () => Promise<{ error: string } | undefined>) =>
    start(async () => {
      setError(null);
      const result = await reach(call());
      if (result) setError(result.error);
    });
  return (
    <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
      {error && <p role="alert" className="mr-auto text-sm font-medium text-[#c62828]">{error}</p>}
      {a.canCancel && (
        <button
          type="button"
          disabled={pending}
          onClick={() => window.confirm("Cancel this consultation? A paid booking is refunded.") && act(() => cancelConsultation(a.id))}
          className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#e98b8b] px-4 py-1.5 font-heading text-sm font-bold text-[#c62828] hover:bg-[#fdeaea] disabled:opacity-60"
        >
          <CloseIcon size={18} /> Cancel Consultation
        </button>
      )}
      {a.canConfirm && (
        <button
          type="button"
          disabled={pending}
          onClick={() => act(() => confirmConsultation(a.id))}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-1.5 font-heading text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60"
        >
          <CheckCircleIcon size={18} /> {pending ? "Saving…" : "Confirm It Happened"}
        </button>
      )}
    </div>
  );
}

// ——— My Appointments (15) ———

type Groups = { upcoming: ClientAppointment[]; past: ClientAppointment[]; cancelled: ClientAppointment[] };

const TABS = [
  { key: "upcoming", label: "Upcoming", icon: <CalendarMonthIcon size={20} /> },
  { key: "past", label: "Past Appointments", icon: <ScheduleIcon size={20} /> },
  { key: "cancelled", label: "Cancelled", icon: <CloseIcon size={20} className="text-[#d93636]" /> },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function AppointmentTabs({ groups }: { groups: Groups }) {
  const [tab, setTab] = useState<TabKey>("upcoming");
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const list = groups[tab];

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
              {t.label} ({groups[t.key].length})
            </button>
          );
        })}
      </div>

      {list.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white px-5 py-10 text-center text-sm text-muted shadow-soft">No {current.label.toLowerCase()} appointments.</p>
      ) : tab === "upcoming" ? (
        list.map((a) => <UpcomingCard key={a.id} a={a} />)
      ) : (
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
          <ul className="px-4">{list.map((a) => <AppointmentRow key={a.id} a={a} />)}</ul>
        </section>
      )}

      {/* The mockup previews the latest past appointment under the upcoming one; View All opens the Past tab. */}
      {tab === "upcoming" && groups.past.length > 0 && (
        <Card
          icon={<HistoryIcon size={26} />}
          title="Past Appointments"
          action={<button type="button" onClick={() => setTab("past")} className={outlinePill}>View All <ArrowForwardIcon size={18} /></button>}
        >
          <ul className="px-4"><AppointmentRow a={groups.past[0]} /></ul>
        </Card>
      )}
    </>
  );
}

// shortcut: video join waits for the meeting integration (deferred on the backend), so Join Meeting carries data-pending.
function UpcomingCard({ a }: { a: ClientAppointment }) {
  const d = when(a);
  return (
    <article className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusChip status={a.chip} />
        <span className="text-[13px] text-body">{a.note}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-8 gap-y-5">
        <AdvocateBlock a={a} />
        <ul className="flex min-w-[210px] flex-1 flex-col gap-3 text-[14px] text-body">
          <li className="flex items-start gap-3">
            <CalendarMonthIcon size={24} className="shrink-0 text-brand" />
            <span><b className="block font-heading text-[16px] text-navy">{d.long}</b>{d.weekday}</span>
          </li>
          <li className="flex items-start gap-3">
            <ScheduleIcon size={24} className="shrink-0 text-brand" />
            <b className="font-heading text-[16px] text-navy">{formatTime(a.scheduledAt)}</b>
          </li>
          <li className="flex items-start gap-3">
            <span className="shrink-0 text-brand">{modeIcon(a, 24)}</span>
            <b className="font-heading text-[16px] text-navy">{modeLabel(a.mode)}</b>
          </li>
        </ul>
        <div className="min-w-[220px] flex-1">
          <h3 className="font-heading text-[16px] font-bold text-navy">Meeting Details</h3>
          {a.mode === "video" ? (
            <>
              <p className="mt-1 text-[14px] text-ink">Online meetings open from the dashboard at the scheduled time.</p>
              <button type="button" data-pending="Joining online meetings" className="mt-3 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep">
                <VideocamIcon size={20} /> Join Meeting <ArrowForwardIcon size={18} />
              </button>
            </>
          ) : a.mode === "phone" ? (
            <p className="mt-1 text-[14px] text-ink">Phone consultation at the scheduled time.</p>
          ) : (
            <p className="mt-1 text-[14px] text-ink">In-person consultation{a.lawyer ? ` in ${a.lawyer.city}` : ""}.</p>
          )}
          <p className="mt-2 text-[14px] text-ink">Fee: <b className="text-navy">PKR {a.feePkr.toLocaleString("en-US")}</b></p>
        </div>
      </div>
      <ConsultationActions a={a} />
    </article>
  );
}

// One past or cancelled appointment. On Consultations (16) the row drops the rating and adds the summary download; a
// completed consultation links to writing its review.
// shortcut: the summary download has no backend yet (data-pending); wire it if the consultations API adds summaries.
function AppointmentRow({ a, consultation = false }: { a: ClientAppointment; consultation?: boolean }) {
  const d = when(a);
  const name = a.lawyer?.name ?? a.lawyerName ?? "Advocate";
  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line py-4 last:border-0">
      <span className="flex min-w-[220px] flex-1 items-center gap-3.5">
        <PersonPhoto name={name} photoUrl={a.lawyer?.photoUrl ?? a.lawyerPhotoUrl} px={consultation ? 56 : 72} className={`rounded-full ${consultation ? "size-14" : "size-18"}`} />
        <span className="min-w-0">
          <span className="block font-heading text-[16px] font-bold text-navy">{name}</span>
          {a.lawyer && <span className="block text-[13px] text-body">Advocate – {a.lawyer.city}</span>}
          {!consultation && a.lawyer && <Stars rating={a.lawyer.rating} reviews={a.lawyer.reviews} />}
        </span>
      </span>
      <span className="flex w-[180px] flex-col gap-1.5 text-[14px] text-ink">
        <span className="flex items-center gap-2"><CalendarMonthIcon size={18} className="text-brand" /> {d.long} · {d.weekday}</span>
        <span className="flex items-center gap-2"><ScheduleIcon size={18} className="text-brand" /> {formatTime(a.scheduledAt)} · {modeLabel(a.mode).replace(" Consultation", "")}</span>
      </span>
      <span className="flex w-[200px] flex-col items-start gap-1">
        <StatusChip status={a.chip} />
        <span className="text-[13px] text-body">{a.note}</span>
      </span>
      <span className="flex items-center gap-2">
        {a.status === "completed" && a.lawyerId && (
          <Link href={`/client/reviews?lawyer=${a.lawyerId}`} className={outlinePill}>
            <RateReviewIcon size={18} /> Review
          </Link>
        )}
        {consultation && (
          <button type="button" aria-label={`Download consultation summary with ${name}`} data-pending="Consultation summaries" className="flex size-9 items-center justify-center rounded-full bg-mint text-brand hover:bg-mint-strong">
            <DownloadIcon size={20} />
          </button>
        )}
      </span>
    </li>
  );
}

export function AppointmentSummary({ groups }: { groups: Groups }) {
  const rows = [
    { label: "Upcoming", value: groups.upcoming.length, icon: <CalendarMonthIcon size={22} className="text-brand" /> },
    { label: "Completed", value: groups.past.filter((a) => a.status === "completed").length, icon: <CheckCircleIcon size={22} className="text-[#14894a]" /> },
    { label: "Cancelled", value: groups.cancelled.length, icon: <CloseIcon size={22} className="text-[#d93636]" /> },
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
        <a href={`${SITE}/find-a-lawyer`} className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep">
          Book Now <ArrowForwardIcon size={18} />
        </a>
      </div>
    </section>
  );
}

// ——— Consultations (16) ———

// The next upcoming consultation; it is not live, so the card says "Next Consultation" rather than faking a call.
// shortcut: video calls are deferred on the backend, so the timer is static, Mute / Turn Off only toggle in the page and
// End Call carries data-pending; drive them from the meeting session once it exists.
export function NextConsultation({ a }: { a?: ClientAppointment }) {
  const [muted, setMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  if (!a) {
    return (
      <section className="rounded-2xl border border-line bg-white p-8 text-center shadow-soft">
        <p className="text-sm text-muted">You have no upcoming consultations.</p>
        <a href={`${SITE}/find-a-lawyer`} className={`${outlinePill} mt-3`}>Book a Consultation <ArrowForwardIcon size={18} /></a>
      </section>
    );
  }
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
        <span className="text-[14px] text-body">{when(a).long} · {formatTime(a.scheduledAt)} · {modeLabel(a.mode)}</span>
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-6">
        <AdvocateBlock a={a} />
        {a.mode === "video" ? (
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
        ) : (
          <p className="min-w-[200px] flex-1 text-[15px] text-ink">{a.mode === "phone" ? "Phone consultation at the scheduled time." : `In-person consultation${a.lawyer ? ` in ${a.lawyer.city}` : ""}.`}</p>
        )}
      </div>
      <ConsultationActions a={a} />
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

export function PastConsultations({ past }: { past: ClientAppointment[] }) {
  return (
    <Card icon={<HistoryIcon size={26} />} title="Past Consultations" action={<ViewAll href="/client/appointments" />}>
      {past.length === 0 ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">No past consultations yet.</p>
      ) : (
        <ul className="px-4">{past.map((a) => <AppointmentRow key={a.id} a={a} consultation />)}</ul>
      )}
    </Card>
  );
}
