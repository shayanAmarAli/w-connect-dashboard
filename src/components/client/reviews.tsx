"use client";

import { useState } from "react";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  AssignmentIcon,
  BalanceIcon,
  CalendarMonthIcon,
  ChatIcon,
  CheckCircleIcon,
  DeleteIcon,
  EditIcon,
  ListAltIcon,
  RateReviewIcon,
  ScheduleIcon,
  StarIcon,
} from "../icons";
import { dateParts } from "../dashboard/appointments-data";
import { Avatar, Card, StatCard } from "../dashboard/ui";
import { CLIENT_APPOINTMENTS, CLIENT_REVIEWS, findAdvocate } from "./client-data";

// My Reviews & Ratings (screen 30). Every figure is computed from CLIENT_REVIEWS and CLIENT_APPOINTMENTS; the mockup's
// 12 reviews / 14 consultations don't match the shared sample data. Client-side for the tabs and the sort.

type Review = (typeof CLIENT_REVIEWS)[number];

const TOTAL = CLIENT_REVIEWS.length;
const AVERAGE = TOTAL ? CLIENT_REVIEWS.reduce((s, r) => s + r.rating, 0) / TOTAL : 0;
const COMPLETED = CLIENT_APPOINTMENTS.filter((a) => a.status === "Completed");
// A completed consultation is reviewed when the client reviewed that advocate on the consultation's date.
const PENDING = COMPLETED.filter((a) => !CLIENT_REVIEWS.some((r) => r.advocateId === a.advocateId && r.date === dateParts(a.date).long));

function Stars({ value, size = 20 }: { value: number; size?: number }) {
  return (
    <span role="img" aria-label={`${value.toFixed(1)} out of 5 stars`} className="inline-flex">
      {[1, 2, 3, 4, 5].map((i) => <StarIcon key={i} size={size} className={i <= Math.round(value) ? "text-gold" : "text-[#d9dee2]"} />)}
    </span>
  );
}

export function ReviewStats() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard icon={<ChatIcon size={30} />} tile="bg-[#e2f3e9] text-brand" label="Total Reviews" value={TOTAL} />
      <StatCard icon={<StarIcon size={30} />} tile="bg-[#fff4d9] text-gold" label="Average Rating Given" value={`${AVERAGE.toFixed(1)} / 5`} />
      <StatCard icon={<CheckCircleIcon size={30} />} tile="bg-[#e2f3e9] text-brand" label="Completed Consultations" value={COMPLETED.length} />
    </div>
  );
}

// CLIENT_REVIEWS is newest first and Array.sort is stable, so ties keep the most recent on top.
const SORTS = {
  recent: { label: "Most Recent", by: () => 0 },
  highest: { label: "Highest Rating", by: (a: Review, b: Review) => b.rating - a.rating },
  lowest: { label: "Lowest Rating", by: (a: Review, b: Review) => a.rating - b.rating },
};

type SortKey = keyof typeof SORTS;

export function ReviewList() {
  const [tab, setTab] = useState<"mine" | "pending">("mine");
  const [sort, setSort] = useState<SortKey>("recent");
  const rows = [...CLIENT_REVIEWS].sort(SORTS[sort].by);
  const tabs = [
    { key: "mine" as const, label: "My Reviews", count: TOTAL, icon: <ListAltIcon size={20} /> },
    { key: "pending" as const, label: "Pending Reviews", count: PENDING.length, icon: <ScheduleIcon size={20} /> },
  ];

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Show reviews" className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const active = t.key === tab;
            return (
              <button
                key={t.key}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${active ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand [&_svg]:text-brand"}`}
              >
                {t.icon}
                {t.label} ({t.count})
              </button>
            );
          })}
        </div>
        {tab === "mine" && (
          <label className="flex items-center gap-2 text-sm text-ink">
            Sort by:
            <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="rounded-xl border border-line bg-white px-3 py-2 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20">
              {(Object.keys(SORTS) as SortKey[]).map((k) => <option key={k} value={k}>{SORTS[k].label}</option>)}
            </select>
          </label>
        )}
      </div>

      {tab === "mine" ? (
        <>
          <ul className="flex flex-col gap-3">
            {rows.map((r) => <ReviewCard key={`${r.advocateId}-${r.date}`} r={r} />)}
          </ul>
          {/* All sample reviews fit one page. */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-soft">
            <p className="text-sm text-ink">Showing 1–{rows.length} of {rows.length} reviews</p>
            <nav aria-label="Review pages" className="flex items-center gap-2">
              <button type="button" aria-label="Previous page" disabled className="flex size-9 items-center justify-center rounded-full border border-line text-ink disabled:opacity-40"><ArrowBackIcon size={18} /></button>
              <span aria-current="page" className="flex size-9 items-center justify-center rounded-full bg-brand font-heading text-sm font-bold text-white">1</span>
              <button type="button" aria-label="Next page" disabled className="flex size-9 items-center justify-center rounded-full border border-line text-ink disabled:opacity-40"><ArrowForwardIcon size={18} /></button>
            </nav>
          </div>
        </>
      ) : PENDING.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white px-5 py-10 text-center text-sm text-muted shadow-soft">
          You have reviewed all your completed consultations.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {PENDING.map((a) => {
            const adv = findAdvocate(a.advocateId);
            if (!adv) return null;
            return (
              <li key={a.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft">
                <Avatar name={adv.name} photo={adv.photo} size={56} />
                <div className="min-w-0 flex-1">
                  <p className="font-heading text-lg font-bold text-navy">{adv.name}</p>
                  <p className="text-sm text-body">{a.topic} • {dateParts(a.date).long}</p>
                </div>
                {/* shortcut: reviews can't be saved yet (no backend, data-pending); open a review form with the reviews API. */}
                <button type="button" data-pending="Writing reviews" className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep">
                  <RateReviewIcon size={18} /> Write a Review
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function ReviewCard({ r }: { r: Review }) {
  const adv = findAdvocate(r.advocateId);
  if (!adv) return null;
  const chip = "inline-flex items-center gap-1.5 rounded-full bg-[#f2f6f4] px-3 py-1 text-[13px] text-ink [&_svg]:text-brand";
  return (
    <li className="flex flex-wrap gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft">
      <div className="flex w-full items-center gap-3 sm:w-56 sm:shrink-0 sm:border-r sm:border-line sm:pr-4">
        <Avatar name={adv.name} photo={adv.photo} size={72} />
        <div className="min-w-0">
          <p className="font-heading text-[17px] font-bold text-navy">{adv.name}</p>
          <p className="text-[13px] text-body">{adv.area}</p>
        </div>
      </div>
      <div className="min-w-0 flex-1 basis-64">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <span className={chip}><CalendarMonthIcon size={16} /> {r.date}</span>
            <span className={chip}><BalanceIcon size={16} /> {r.duration}</span>
          </div>
          {/* shortcut: edit and delete have no backend (delete also needs a confirm step), so they carry data-pending; wire them
              to the reviews API. */}
          <div className="flex gap-2">
            <button type="button" aria-label={`Edit review for ${adv.name}`} data-pending="Editing reviews" className="inline-flex items-center gap-1.5 rounded-lg border border-brand/40 px-3 py-1.5 text-[13px] font-semibold text-brand hover:bg-mint">
              <EditIcon size={16} /> Edit
            </button>
            <button type="button" aria-label={`Delete review for ${adv.name}`} data-pending="Deleting reviews" className="inline-flex items-center gap-1.5 rounded-lg border border-[#e98b8b] px-3 py-1.5 text-[13px] font-semibold text-[#c62828] hover:bg-[#fdeaea]">
              <DeleteIcon size={16} /> Delete
            </button>
          </div>
        </div>
        <p className="mt-2 flex items-center gap-2">
          <Stars value={r.rating} />
          <span className="font-heading font-bold text-navy">{r.rating.toFixed(1)} / 5</span>
        </p>
        <p className="mt-1.5 text-[15px] text-ink">{r.text}</p>
      </div>
    </li>
  );
}

export function RatingSummary() {
  return (
    <Card icon={<StarIcon size={26} />} title="Rating Summary">
      <div className="px-5 pt-1 pb-5">
        <div className="text-center">
          <p className="font-heading text-navy">
            <span className="text-4xl font-extrabold">{AVERAGE.toFixed(1)}</span> <span className="text-xl font-bold">/ 5.0</span>
          </p>
          <Stars value={AVERAGE} size={26} />
          <p className="text-sm text-ink">Based on {TOTAL} {TOTAL === 1 ? "review" : "reviews"}</p>
        </div>
        <ul className="mt-4 space-y-2.5">
          {[5, 4, 3, 2, 1].map((stars) => {
            const n = CLIENT_REVIEWS.filter((r) => r.rating === stars).length;
            const pct = TOTAL ? Math.round((n / TOTAL) * 100) : 0;
            return (
              <li key={stars} className="flex items-center gap-3 text-sm text-ink">
                <span className="flex w-16 shrink-0 items-center gap-1"><StarIcon size={16} className="text-gold" /> {stars} Star</span>
                <span aria-hidden className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e6eeea]">
                  <span className="block h-full rounded-full bg-[#14894a]" style={{ width: `${pct}%` }} />
                </span>
                <span className="w-16 shrink-0 text-right">{pct}% ({n})</span>
              </li>
            );
          })}
        </ul>
      </div>
    </Card>
  );
}

// shortcut: Write a Review has no backend (data-pending); open a review form for a pending consultation with the reviews API.
export function RateConsultation() {
  return (
    <section className="rounded-2xl border border-line bg-linear-to-br from-[#f4faf6] to-[#dff0e6] p-5 shadow-soft">
      <div className="flex items-start gap-3">
        <AssignmentIcon size={44} className="shrink-0 text-brand" />
        <div>
          <h2 className="font-heading text-lg font-bold text-navy">Rate a Recent Consultation</h2>
          <p className="mt-1 text-sm text-ink">Have you recently consulted an advocate? Share your feedback to help others.</p>
        </div>
      </div>
      <button type="button" data-pending="Writing reviews" className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
        Write a Review <ArrowForwardIcon size={18} />
      </button>
    </section>
  );
}
