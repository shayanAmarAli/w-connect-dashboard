"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  AttachFileIcon,
  BalanceIcon,
  BoltIcon,
  CalendarMonthIcon,
  DeleteIcon,
  DescriptionIcon,
  DownloadIcon,
  FolderIcon,
  GroupsIcon,
  IdCardIcon,
  ImageIcon,
  InfoIcon,
  MailIcon,
  MoreVertIcon,
  PictureAsPdfIcon,
  PieChartIcon,
  SellIcon,
  UploadIcon,
  VerifiedUserIcon,
  VisibilityIcon,
} from "../icons";
import { Card, Chip } from "../dashboard/ui";
import { CLIENT_DOCUMENTS, type ClientDocument, STORAGE_LIMIT_KB, findBrief } from "./client-data";

// My Documents (screen 25) and Document Details (26; design-variants B10 uses the advocate's info column + preview, so
// the page reuses its DocumentViewer). Client-side for the tabs. Anything that needs file storage (upload, download,
// email, delete) renders as in the mockups only.

const KIND: Record<ClientDocument["kind"], (size: number) => React.ReactNode> = {
  PDF: (s) => <PictureAsPdfIcon size={s} className="text-[#e53935]" />,
  DOCX: (s) => <DescriptionIcon size={s} className="text-[#2563c9]" />,
  JPG: (s) => <ImageIcon size={s} className="text-[#6d3fd1]" />,
};

const TYPE_TONE: Record<ClientDocument["type"], "green" | "blue" | "purple"> = { "Legal Brief": "green", "Supporting Doc": "blue", Other: "purple" };

const formatSize = (kb: number) => (kb >= 1024 ? `${Number((kb / 1024).toFixed(1))} MB` : `${kb} KB`);
const datePart = (at: string) => at.split(" · ")[0];
const timePart = (at: string) => at.split(" · ")[1] ?? "";

// shortcut: upload needs file storage (picker, drag and drop, size and type checks), so Choose File carries data-pending;
// wire it to the documents API.
export function UploadDocument() {
  return (
    <section className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-2xl border-2 border-dashed border-brand/50 bg-[#f7fbf8] px-5 py-4">
      <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-brand text-white"><UploadIcon size={34} /></span>
      <div className="min-w-[200px] flex-1">
        <h2 className="font-heading text-xl font-bold text-navy">Upload New Document</h2>
        <p className="mt-0.5 text-[13px] text-ink">Supported formats: PDF, DOC, DOCX, JPG, PNG <span aria-hidden className="mx-1 text-muted">|</span> Max size: 10 MB</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" data-pending="Uploads" className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 font-heading text-[15px] font-bold text-white hover:bg-brand-deep">
          <AttachFileIcon size={20} className="-rotate-45" /> Choose File
        </button>
        <span className="text-sm font-semibold text-navy">or Drag &amp; Drop</span>
      </div>
    </section>
  );
}

const TABS = [
  { key: "all", label: "All Documents", icon: <FolderIcon size={20} />, match: () => true },
  { key: "brief", label: "Legal Briefs", icon: <BalanceIcon size={20} />, match: (d: ClientDocument) => d.type === "Legal Brief" },
  { key: "supporting", label: "Supporting Docs", icon: <DescriptionIcon size={20} />, match: (d: ClientDocument) => d.type === "Supporting Doc" },
  { key: "other", label: "Other", icon: <IdCardIcon size={20} />, match: (d: ClientDocument) => d.type === "Other" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const th = "px-3 py-3 text-left font-semibold whitespace-nowrap text-navy";
const td = "px-3 py-3 align-middle";
const iconBtn = "flex size-9 items-center justify-center rounded-full text-brand hover:bg-mint";

export function DocumentsTable() {
  const [tab, setTab] = useState<TabKey>("all");
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const rows = CLIENT_DOCUMENTS.filter(current.match);

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div role="group" aria-label="Filter documents" className="flex flex-wrap gap-2 border-b border-line p-3">
        {TABS.map((t) => {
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
              {t.label} ({CLIENT_DOCUMENTS.filter(t.match).length})
            </button>
          );
        })}
      </div>
      <div className="overflow-x-auto px-2">
        <table className="w-full min-w-[760px] text-[14px]">
          <thead className="border-b border-line bg-[#f4faf6]">
            <tr>
              {["#", "Document Name", "Type", "Uploaded On", "Size", "Actions"].map((h) => <th key={h} className={th}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((d, i) => (
              <tr key={d.id} className="border-b border-line/70 last:border-0">
                <td className={`${td} text-ink`}>{i + 1}</td>
                <td className={td}>
                  <span className="flex items-center gap-3">
                    <span className="shrink-0">{KIND[d.kind](30)}</span>
                    <Link href={`/client/documents/${d.id}`} className="font-semibold text-navy hover:text-brand hover:underline">{d.name}</Link>
                  </span>
                </td>
                <td className={td}><Chip tone={TYPE_TONE[d.type]}>{d.type}</Chip></td>
                <td className={`${td} whitespace-nowrap text-ink`}>{datePart(d.uploaded)}<br />{timePart(d.uploaded)}</td>
                <td className={`${td} whitespace-nowrap text-ink`}>{formatSize(d.sizeKb)}</td>
                <td className={td}>
                  <span className="flex items-center gap-1">
                    {/* shortcut: download and the row menu need file storage (data-pending); wire them to the documents API. */}
                    <button type="button" aria-label={`Download ${d.name}`} data-pending="Downloads" className={`${iconBtn} bg-mint`}><DownloadIcon size={20} /></button>
                    <button type="button" aria-label={`More actions for ${d.name}`} data-pending="More actions" className="flex size-9 items-center justify-center rounded-full text-ink hover:bg-mint"><MoreVertIcon size={22} /></button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* All sample documents fit one page. */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
        <p className="text-sm text-ink">Showing 1–{rows.length} of {rows.length} documents</p>
        <nav aria-label="Document pages" className="flex items-center gap-2">
          <span aria-current="page" className="flex size-9 items-center justify-center rounded-full bg-brand font-heading text-sm font-bold text-white">1</span>
          <button type="button" aria-label="Previous page" disabled className="flex size-9 items-center justify-center rounded-full border border-line text-ink disabled:opacity-40"><ArrowBackIcon size={18} /></button>
          <button type="button" aria-label="Next page" disabled className="flex size-9 items-center justify-center rounded-full border border-line text-ink disabled:opacity-40"><ArrowForwardIcon size={18} /></button>
        </nav>
      </div>
    </section>
  );
}

export function StorageUsage() {
  const usedKb = CLIENT_DOCUMENTS.reduce((s, d) => s + d.sizeKb, 0);
  const pct = Math.round((usedKb / STORAGE_LIMIT_KB) * 100);
  return (
    <Card icon={<PieChartIcon size={26} />} title="Storage Usage">
      <div className="px-5 pt-2 pb-5">
        <div className="flex items-center gap-4">
          <div role="progressbar" aria-label="Storage used" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="h-3 flex-1 overflow-hidden rounded-full bg-[#e6ece8]">
            <div className="h-full rounded-full bg-[#14894a]" style={{ width: `${pct}%` }} />
          </div>
          <span className="font-heading text-lg font-bold text-navy">{pct}%</span>
        </div>
        <p className="mt-2 text-sm text-ink">{formatSize(usedKb)} of {formatSize(STORAGE_LIMIT_KB)} used</p>
      </div>
    </Card>
  );
}

// ——— Document Details (26) ———

export function DocumentInformation({ d }: { d: ClientDocument }) {
  const brief = d.briefId ? findBrief(d.briefId) : undefined;
  const rows: [React.ReactNode, string, React.ReactNode][] = [
    [<DescriptionIcon key="i" size={20} />, "File Name", <span key="v" className="break-all">{d.name}</span>],
    [<SellIcon key="i" size={20} />, "Type", <Chip key="v" tone={TYPE_TONE[d.type]}>{d.type}</Chip>],
    [<CalendarMonthIcon key="i" size={20} />, "Uploaded On", d.uploaded.replace(" · ", " – ")],
    [<FolderIcon key="i" size={20} />, "File Size", formatSize(d.sizeKb)],
    [<BalanceIcon key="i" size={20} />, "Related Brief", brief ? <Link key="v" href={`/client/briefs/${brief.id}`} className="text-brand underline hover:no-underline">{brief.title}</Link> : "—"],
    [<GroupsIcon key="i" size={20} />, "Shared With", d.sharedWith],
  ];
  return (
    <Card icon={<InfoIcon size={26} />} title="Document Information">
      <div className="px-5 pt-2 pb-5">
        <div className="flex items-center gap-4 border-b border-line pb-4">
          <span className="flex size-[96px] shrink-0 items-center justify-center rounded-2xl bg-[#f2f5f8]">{KIND[d.kind](60)}</span>
          <p className="min-w-0 font-heading text-lg font-bold break-words text-navy">{d.name}</p>
        </div>
        <dl className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-3 text-[15px] text-ink">
          {rows.map(([icon, k, v]) => (
            <div key={k} className="contents">
              <dt className="flex items-center gap-3 whitespace-nowrap"><span className="text-brand">{icon}</span> {k}</dt>
              <dd className="min-w-0 text-navy">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Card>
  );
}

// shortcut: download, email and delete need file storage (delete also a confirm step), so they carry data-pending; wire
// them to the documents API.
export function DocumentActions({ d }: { d: ClientDocument }) {
  const tile = "flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] px-2 py-3 text-center text-[13px] font-semibold";
  const normal = `${tile} border-line text-navy hover:border-brand hover:bg-mint [&_svg]:text-brand`;
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-soft">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-navy">
        <BoltIcon size={22} className="text-brand" /> Quick Actions
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <li><a href="#document-preview" className={normal}><VisibilityIcon size={24} /> Preview</a></li>
        <li><button type="button" aria-label={`Download ${d.name}`} data-pending="Downloads" className={normal}><DownloadIcon size={24} /> Download</button></li>
        <li><button type="button" aria-label={`Email ${d.name}`} data-pending="Emailing documents" className={normal}><MailIcon size={24} /> Email</button></li>
        <li><button type="button" aria-label={`Delete ${d.name}`} data-pending="Deleting documents" className={`${tile} border-[#e98b8b] text-[#c62828] hover:bg-[#fdeaea]`}><DeleteIcon size={24} /> Delete</button></li>
      </ul>
    </section>
  );
}

export function DocumentSecure({ d }: { d: ClientDocument }) {
  return (
    <p className="flex items-center gap-3 rounded-2xl border border-line bg-[#f1f8f4] px-5 py-3.5 text-sm text-ink">
      <VerifiedUserIcon size={34} className="shrink-0 text-brand" />
      <span>
        <span className="block font-heading text-base font-bold text-navy">Your document is secure</span>
        {d.sharedWith === "Advocate Only" ? "Only you and your assigned advocate can access this file." : `Only you and ${d.sharedWith} can access this file.`}
      </span>
    </p>
  );
}

// The document rendered as an HTML page until real files are stored: letterhead, title, type and the related brief.
export function ClientDocumentPage({ d }: { d: ClientDocument }) {
  const brief = d.briefId ? findBrief(d.briefId) : undefined;
  return (
    <article aria-label={`${d.name} preview`} className="relative overflow-hidden bg-white px-6 py-8 text-ink shadow-card sm:px-10">
      <span aria-hidden className="absolute -top-16 -right-16 size-40 rotate-45 bg-linear-to-b from-[#1d7a55] to-brand" />
      <span aria-hidden className="absolute -bottom-20 -left-20 size-40 rotate-45 bg-mint-strong" />
      <div className="relative">
        <Image src="/images/wakeel-connect-logo.png" alt="WakeelConnect" width={186} height={60} sizes="186px" className="h-auto w-[150px] sm:w-[186px]" />
        <hr className="my-4 border-t-2 border-brand" />
        <h3 className="text-center font-heading text-2xl font-extrabold text-navy">{d.name.replace(/\.[^.]+$/, "")}</h3>
        <p className="text-center font-heading font-bold text-navy">{d.type}</p>
        {brief ? (
          <>
            <h4 className="mt-5 font-heading font-bold text-navy">1. {brief.title}</h4>
            <p className="mt-1 pl-5 text-sm leading-relaxed">{brief.details}</p>
            {brief.notes && <p className="mt-2 pl-5 text-sm leading-relaxed">{brief.notes}</p>}
            <h4 className="mt-4 font-heading font-bold text-navy">2. Details</h4>
            <ul className="mt-1 list-disc pl-10 text-sm leading-relaxed">
              <li>Case type: {brief.caseType}</li>
              <li>Submitted: {brief.submitted.replace(" · ", " • ")}</li>
              <li>Status: {brief.status}</li>
            </ul>
          </>
        ) : (
          <div aria-hidden className="mt-6 space-y-3">
            {["w-1/3", "w-full", "w-full", "w-5/6", "w-full", "w-2/3"].map((w, i) => <div key={i} className={`h-2.5 rounded-full bg-[#e3e8ec] ${w}`} />)}
          </div>
        )}
      </div>
    </article>
  );
}
