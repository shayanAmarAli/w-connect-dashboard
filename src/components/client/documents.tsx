"use client";

import Link from "next/link";
import { useState } from "react";
import type { DocType, MatterDocument, MatterFile } from "@/lib/api/matters";
import { formatDate, formatDateTime, formatTime } from "@/lib/format";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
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
  PersonIcon,
  PictureAsPdfIcon,
  SellIcon,
  UploadIcon,
  VerifiedUserIcon,
  VisibilityIcon,
} from "../icons";
import { DOC_TYPE_LABEL, OpenFileButton, UploadDocumentForm, fileKind } from "../dashboard/matter-ui";
import { Card, Chip } from "../dashboard/ui";

// My Documents (screen 25) and Document Details (26; design-variants B10 uses the advocate's info column + preview, so
// the page reuses its DocumentViewer), from the files on the client's matters. Every file on a matter is shared with its
// advocate. Opening or downloading asks for a fresh presigned link (valid 10 minutes). A file is addressed by its id plus
// ?matter=<matter id>.

const KIND = {
  PDF: (s: number) => <PictureAsPdfIcon size={s} className="text-[#e53935]" />,
  JPG: (s: number) => <ImageIcon size={s} className="text-[#6d3fd1]" />,
  other: (s: number) => <DescriptionIcon size={s} className="text-[#2563c9]" />,
};
const kindIcon = (name: string, size: number) => {
  const k = fileKind(name);
  return (k === "PDF" || k === "JPG" ? KIND[k] : KIND.other)(size);
};

export const clientDocumentHref = (matterId: string, documentId: string) => `/client/documents/${documentId}?matter=${matterId}`;

const TYPE_TONE: Record<DocType, "green" | "blue" | "purple" | "amber" | "orange"> = { petition: "green", record: "orange", evidence: "blue", id: "amber", other: "purple" };

const typeChip = (t: DocType) => <Chip tone={TYPE_TONE[t] ?? "purple"}>{DOC_TYPE_LABEL[t] ?? t}</Chip>;

// The dashed upload card; the file goes to one of the client's open matters.
export function UploadDocument({ matters }: { matters: { id: string; title: string }[] }) {
  return (
    <section className="rounded-2xl border-2 border-dashed border-brand/50 bg-[#f7fbf8] px-5 py-4">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-brand text-white"><UploadIcon size={34} /></span>
        <div className="min-w-[200px] flex-1">
          <h2 className="font-heading text-xl font-bold text-navy">Upload New Document</h2>
          <p className="mt-0.5 text-[13px] text-ink">Supported formats: PDF, JPG, PNG, WebP, HEIC <span aria-hidden className="mx-1 text-muted">|</span> Max size: 10 MB</p>
        </div>
      </div>
      <div className="mt-4">
        <UploadDocumentForm matters={matters} />
      </div>
    </section>
  );
}

const TABS = [
  { key: "all", label: "All Documents", icon: <FolderIcon size={20} />, match: () => true },
  { key: "legal", label: "Legal Papers", icon: <BalanceIcon size={20} />, match: (d: MatterFile) => d.docType === "petition" || d.docType === "record" },
  { key: "evidence", label: "Evidence", icon: <DescriptionIcon size={20} />, match: (d: MatterFile) => d.docType === "evidence" },
  { key: "other", label: "ID & Other", icon: <IdCardIcon size={20} />, match: (d: MatterFile) => d.docType === "id" || d.docType === "other" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const th = "px-3 py-3 text-left font-semibold whitespace-nowrap text-navy";
const td = "px-3 py-3 align-middle";
const iconBtn = "flex size-9 items-center justify-center rounded-full text-brand hover:bg-mint";

export function DocumentsTable({ files }: { files: MatterFile[] }) {
  const [tab, setTab] = useState<TabKey>("all");
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const rows = files.filter(current.match);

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
              {t.label} ({files.filter(t.match).length})
            </button>
          );
        })}
      </div>
      {rows.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted">{files.length === 0 ? "No documents yet. Files you or your advocate upload to a case appear here." : "No documents of this type."}</p>
      ) : (
        <div className="overflow-x-auto px-2">
          <table className="w-full min-w-[760px] text-[14px]">
            <thead className="border-b border-line bg-[#f4faf6]">
              <tr>
                {["#", "Document Name", "Type", "Uploaded On", "Case", "Actions"].map((h) => <th key={h} className={th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((d, i) => (
                <tr key={d.id} className="border-b border-line/70 last:border-0">
                  <td className={`${td} text-ink`}>{i + 1}</td>
                  <td className={td}>
                    <span className="flex items-center gap-3">
                      <span className="shrink-0">{kindIcon(d.name, 30)}</span>
                      <span className="min-w-0">
                        <Link href={clientDocumentHref(d.matter.id, d.id)} className="block font-semibold break-all text-navy hover:text-brand hover:underline">{d.name}</Link>
                        <span className="text-[13px] text-body">By {d.uploadedBy}</span>
                      </span>
                    </span>
                  </td>
                  <td className={td}>{typeChip(d.docType)}</td>
                  <td className={`${td} whitespace-nowrap text-ink`}>{formatDate(d.uploadedAt)}<br />{formatTime(d.uploadedAt)}</td>
                  <td className={`${td} text-ink`}>{d.matter.title}</td>
                  <td className={td}>
                    <span className="flex items-center gap-1">
                      <OpenFileButton matterId={d.matter.id} documentId={d.id} aria-label={`Download ${d.name}`} className={`${iconBtn} bg-mint`}><DownloadIcon size={20} /></OpenFileButton>
                      {/* shortcut: rename and delete have no API (data-pending). */}
                      <button type="button" aria-label={`More actions for ${d.name}`} data-pending="More actions" className="flex size-9 items-center justify-center rounded-full text-ink hover:bg-mint"><MoreVertIcon size={22} /></button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* The API returns every file at once, so there is one page. */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
        <p className="text-sm text-ink">{rows.length ? `Showing 1–${rows.length} of ${rows.length} documents` : "No documents"}</p>
        <nav aria-label="Document pages" className="flex items-center gap-2">
          <span aria-current="page" className="flex size-9 items-center justify-center rounded-full bg-brand font-heading text-sm font-bold text-white">1</span>
          <button type="button" aria-label="Previous page" disabled className="flex size-9 items-center justify-center rounded-full border border-line text-ink disabled:opacity-40"><ArrowBackIcon size={18} /></button>
          <button type="button" aria-label="Next page" disabled className="flex size-9 items-center justify-center rounded-full border border-line text-ink disabled:opacity-40"><ArrowForwardIcon size={18} /></button>
        </nav>
      </div>
    </section>
  );
}

// ——— Document Details (26) ———

type Matter = { id: string; title: string; lawyerName: string };

export function DocumentInformation({ d, matter }: { d: MatterDocument; matter: Matter }) {
  const rows: [React.ReactNode, string, React.ReactNode][] = [
    [<DescriptionIcon key="i" size={20} />, "File Name", <span key="v" className="break-all">{d.name}</span>],
    [<SellIcon key="i" size={20} />, "Type", typeChip(d.docType)],
    [<CalendarMonthIcon key="i" size={20} />, "Uploaded On", formatDateTime(d.uploadedAt)],
    [<PersonIcon key="i" size={20} />, "Uploaded By", d.uploadedBy],
    [<BalanceIcon key="i" size={20} />, "Case", <Link key="v" href={`/client/messages?matter=${matter.id}`} className="text-brand underline hover:no-underline">{matter.title}</Link>],
    [<GroupsIcon key="i" size={20} />, "Shared With", matter.lawyerName],
  ];
  return (
    <Card icon={<InfoIcon size={26} />} title="Document Information">
      <div className="px-5 pt-2 pb-5">
        <div className="flex items-center gap-4 border-b border-line pb-4">
          <span className="flex size-[96px] shrink-0 items-center justify-center rounded-2xl bg-[#f2f5f8]">{kindIcon(d.name, 60)}</span>
          <p className="min-w-0 font-heading text-lg font-bold break-all text-navy">{d.name}</p>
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

// shortcut: email and delete have no API (data-pending; delete also needs a confirm step).
export function DocumentActions({ d, matterId }: { d: MatterDocument; matterId: string }) {
  const tile = "flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-xl border-[1.5px] px-2 py-3 text-center text-[13px] font-semibold";
  const normal = `${tile} border-line text-navy hover:border-brand hover:bg-mint [&_svg]:text-brand`;
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-soft">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-navy">
        <BoltIcon size={22} className="text-brand" /> Quick Actions
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <li><a href="#document-preview" className={normal}><VisibilityIcon size={24} /> Preview</a></li>
        <li><OpenFileButton matterId={matterId} documentId={d.id} aria-label={`Download ${d.name}`} className={normal}><DownloadIcon size={24} /> Download</OpenFileButton></li>
        <li><button type="button" aria-label={`Email ${d.name}`} data-pending="Emailing documents" className={normal}><MailIcon size={24} /> Email</button></li>
        <li><button type="button" aria-label={`Delete ${d.name}`} data-pending="Deleting documents" className={`${tile} border-[#e98b8b] text-[#c62828] hover:bg-[#fdeaea]`}><DeleteIcon size={24} /> Delete</button></li>
      </ul>
    </section>
  );
}

export function DocumentSecure({ lawyerName }: { lawyerName: string }) {
  return (
    <p className="flex items-center gap-3 rounded-2xl border border-line bg-[#f1f8f4] px-5 py-3.5 text-sm text-ink">
      <VerifiedUserIcon size={34} className="shrink-0 text-brand" />
      <span>
        <span className="block font-heading text-base font-bold text-navy">Your document is secure</span>
        Only you and {lawyerName}, your advocate on this case, can access this file.
      </span>
    </p>
  );
}

