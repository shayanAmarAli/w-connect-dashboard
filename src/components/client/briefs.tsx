"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  AttachFileIcon,
  BalanceIcon,
  CalendarMonthIcon,
  CancelIcon,
  ChatIcon,
  CheckCircleIcon,
  CheckIcon,
  CloseIcon,
  DescriptionIcon,
  DownloadIcon,
  GroupsIcon,
  HomeIcon,
  ListAltIcon,
  MonitorHeartIcon,
  PersonIcon,
  RefreshIcon,
  ScheduleIcon,
  SearchIcon,
  SellIcon,
  UploadIcon,
  VerifiedUserIcon,
  WorkIcon,
} from "../icons";

import { Avatar, Card, Chip, DocIcon } from "../dashboard/ui";
import { SITE } from "../site-url";
import { type Brief, type BriefStatus, BRIEFS, findAdvocate } from "./client-data";
import { Stars } from "./appointments";

// My Legal Briefs (screen 13) and Legal Brief Details (14). Tabs and search work in the browser; download and upload
// need a backend and render as in the mockups.

export function BriefStatusChip({ status }: { status: BriefStatus }) {
  switch (status) {
    case "In Review":
      return <Chip tone="amber" icon={<ScheduleIcon size={16} />}>In Review</Chip>;
    case "Resolved":
      return <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Resolved</Chip>;
    case "Cancelled":
      return <Chip tone="red" icon={<CancelIcon size={16} />}>Cancelled</Chip>;
  }
}

const CATEGORY_ICON: Record<Brief["category"], typeof HomeIcon> = { property: HomeIcon, family: GroupsIcon, agreement: BalanceIcon, tax: WorkIcon };

function CategoryIcon({ category, size }: { category: Brief["category"]; size: number }) {
  const Icon = CATEGORY_ICON[category];
  return <Icon size={size} />;
}

const TABS = [
  { key: "all", label: "All Briefs", icon: <ListAltIcon size={20} />, match: () => true },
  { key: "review", label: "In Review", icon: <ScheduleIcon size={20} />, match: (b: Brief) => b.status === "In Review" },
  { key: "resolved", label: "Resolved", icon: <CheckCircleIcon size={20} className="text-[#14894a]" />, match: (b: Brief) => b.status === "Resolved" },
  { key: "cancelled", label: "Cancelled", icon: <CloseIcon size={20} className="text-[#d93636]" />, match: (b: Brief) => b.status === "Cancelled" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const outlinePill = "inline-flex items-center justify-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-mint";

export function BriefList() {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const q = query.trim().toLowerCase();
  const rows = BRIEFS.filter(current.match).filter((b) => !q || [b.title, b.summary, b.caseType].some((s) => s.toLowerCase().includes(q)));

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div className="flex flex-wrap items-center gap-3 border-b border-line p-3">
        <div role="group" aria-label="Filter briefs" className="flex flex-wrap gap-2">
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
                {t.label} ({BRIEFS.filter(t.match).length})
              </button>
            );
          })}
        </div>
        <label className="flex min-w-0 flex-1 basis-56 items-center gap-2 rounded-full border border-line px-4 py-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
          <SearchIcon size={20} className="shrink-0 text-muted" />
          <span className="sr-only">Search your briefs</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your briefs..." className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
        </label>
      </div>
      {rows.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted">No briefs match{q ? ` "${query.trim()}"` : ""}.</p>
      ) : (
        <ul className="px-3 pb-1">
          {rows.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line px-1 py-4 last:border-0">
              <span aria-hidden className="flex size-16 shrink-0 items-center justify-center rounded-full bg-mint-strong text-brand">
                <CategoryIcon category={b.category} size={32} />
              </span>
              <span className="min-w-[200px] flex-1 space-y-0.5">
                <span className="block font-heading text-[17px] font-bold text-navy">{b.title}</span>
                <span className="block text-[14px] text-body">{b.summary}</span>
                <span className="flex items-center gap-1.5 text-[13px] text-ink">
                  <CalendarMonthIcon size={16} className="text-brand" /> {b.submitted.replace(" · ", " • ")}
                </span>
              </span>
              <span className="flex w-[190px] flex-col items-start gap-1">
                <BriefStatusChip status={b.status} />
                <span className="text-[13px] text-body">{b.statusNote}</span>
              </span>
              <Link href={`/client/briefs/${b.id}`} className={outlinePill}>
                View Details <ArrowForwardIcon size={18} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function BriefsSafeStrip() {
  return (
    <section className="flex items-center gap-4 rounded-2xl border border-line bg-linear-to-r from-[#f4faf6] to-[#dff0e6] p-5 shadow-soft">
      <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white/70 text-brand">
        <VerifiedUserIcon size={32} />
      </span>
      <div className="min-w-0">
        <h2 className="font-heading text-lg font-bold text-navy">Your Legal Briefs are Safe with Us</h2>
        <p className="text-sm text-ink">All your information is secure and confidential.</p>
      </div>
    </section>
  );
}

// ——— Legal Brief Details (14) ———

export function BriefHeader({ b }: { b: Brief }) {
  const [date, time] = b.submitted.split(" · ");
  const tiles = [
    { label: "Submitted On", value: date, sub: time, icon: <CalendarMonthIcon size={24} /> },
    { label: "Expected Response", value: b.expectedResponse, icon: <RefreshIcon size={24} /> },
    { label: "Case Type", value: b.caseType, icon: <SellIcon size={24} /> },
  ];
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-start gap-4">
        <span aria-hidden className="text-brand"><CategoryIcon category={b.category} size={40} /></span>
        <div className="min-w-[200px] flex-1">
          <h2 className="font-heading text-xl font-bold text-navy sm:text-2xl">{b.title}</h2>
          <p className="mt-0.5 text-[15px] text-ink">{b.summary}</p>
        </div>
        <BriefStatusChip status={b.status} />
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="flex items-center gap-3 rounded-xl bg-mint px-4 py-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-brand">{t.icon}</span>
            <div className="min-w-0">
              <dt className="text-[13px] text-body">{t.label}</dt>
              <dd className="font-heading text-[15px] font-bold text-navy">{t.value}</dd>
              {t.sub && <dd className="text-[13px] text-body">{t.sub}</dd>}
            </div>
          </div>
        ))}
      </dl>
    </section>
  );
}

// The last finished step is the current one while later steps are still pending (the mockup's "Under Review").
export function BriefProgress({ b }: { b: Brief }) {
  return (
    <Card icon={<MonitorHeartIcon size={26} />} title="Progress Timeline">
      <ol className="flex px-3 pt-4 pb-5">
        {b.progress.map((s, i) => {
          const next = b.progress[i + 1];
          const cancelled = s.label === "Cancelled";
          const current = s.done && next !== undefined && !next.done;
          return (
            <li key={s.label} aria-current={current ? "step" : undefined} className="relative flex flex-1 flex-col items-center text-center">
              {i > 0 && <span aria-hidden className={`absolute top-4 right-1/2 h-[3px] w-full ${s.done ? "bg-brand" : "bg-line"}`} />}
              <span
                className={`relative flex size-8 items-center justify-center rounded-full ${
                  cancelled ? "bg-[#d93636] text-white" : current ? "bg-brand text-white ring-4 ring-mint" : s.done ? "bg-[#14894a] text-white" : "bg-[#dde3e0] text-white"
                }`}
              >
                {cancelled ? <CloseIcon size={18} /> : current ? <BalanceIcon size={17} /> : s.done ? <CheckIcon size={20} /> : null}
              </span>
              <span className={`mt-2 font-heading text-[14px] text-navy sm:text-[15px] ${current ? "font-extrabold" : "font-bold"}`}>{s.label}</span>
              <span className="mt-0.5 max-w-[150px] text-[12px] leading-snug text-body sm:text-[13px]">{s.at ?? "Pending"}</span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export function BriefCaseDetails({ b }: { b: Brief }) {
  return (
    <Card icon={<DescriptionIcon size={26} />} title="Case Details">
      <div className="px-5 pt-1 pb-5 text-[15px] text-ink">
        <p>{b.details}</p>
        {b.notes && (
          <div className="mt-4 border-t border-line pt-4">
            <h3 className="font-heading font-bold text-navy">Additional Notes:</h3>
            <p className="mt-1">{b.notes}</p>
          </div>
        )}
      </div>
    </Card>
  );
}

export function AssignedAdvocate({ advocateId, status }: { advocateId: string; status: BriefStatus }) {
  const a = findAdvocate(advocateId);
  if (!a) return null;
  return (
    <Card icon={<PersonIcon size={26} />} title="Assigned Advocate">
      <div className="px-5 pt-2 pb-5">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={a.name} photo={a.photo} size={96} />
          <div className="min-w-0">
            <p className="font-heading text-xl font-bold text-navy">{a.name}</p>
            <p className="text-[15px] text-ink">Advocate – {a.city}</p>
            <Stars rating={a.rating} reviews={a.reviews} />
            <a href={`${SITE}/lawyers/${a.id}`} className={`${outlinePill} mt-2`}>
              View Profile <ArrowForwardIcon size={18} />
            </a>
          </div>
        </div>
        {status === "In Review" && (
          <p className="mt-4 flex items-center gap-3 rounded-xl bg-mint px-4 py-3 text-sm text-ink">
            <ChatIcon size={22} className="shrink-0 text-brand" /> You will be notified once the advocate responds to your request.
          </p>
        )}
      </div>
    </Card>
  );
}

// shortcut: downloads have no backend yet (data-pending); wire them to the documents API.
export function RelatedDocuments({ b }: { b: Brief }) {
  return (
    <Card icon={<AttachFileIcon size={26} />} title="Related Documents">
      {b.documents.length === 0 ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">No documents attached to this brief.</p>
      ) : (
        <ul className="px-5 pb-2">
          {b.documents.map((d) => (
            <li key={d.name} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
              <DocIcon kind={d.kind} size={28} />
              <span className="min-w-0 flex-1 truncate text-[15px] text-navy">{d.name}</span>
              <span className="text-[13px] whitespace-nowrap text-body">({d.sizeKb} KB)</span>
              <button type="button" aria-label={`Download ${d.name}`} data-pending="Downloads" className="flex size-9 shrink-0 items-center justify-center rounded-full text-brand hover:bg-mint">
                <DownloadIcon size={20} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// shortcut: Upload Document has no backend yet (data-pending); wire it to the documents API with a file picker.
export function BriefActions({ b }: { b: Brief }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft">
      <Link href="/client/briefs" className={`${outlinePill} py-2`}>
        <ArrowBackIcon size={18} /> Back to My Briefs
      </Link>
      <span className="flex flex-wrap gap-3">
        {b.advocateId && (
          <Link href="/client/messages" className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep">
            <ChatIcon size={18} /> Send Message
          </Link>
        )}
        <button type="button" data-pending="Uploads" className={`${outlinePill} py-2`}>
          <UploadIcon size={18} /> Upload Document
        </button>
      </span>
    </section>
  );
}
