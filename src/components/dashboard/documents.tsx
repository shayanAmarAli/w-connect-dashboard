"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { MatterDocument, MatterFile } from "@/lib/api/matters";
import { formatDate, formatDateTime, formatTime } from "@/lib/format";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  AttachFileIcon,
  BoltIcon,
  ChatIcon,
  DeleteIcon,
  DescriptionIcon,
  DownloadIcon,
  EditNoteIcon,
  FilterListIcon,
  FolderIcon,
  FolderZipIcon,
  ImageIcon,
  InfoIcon,
  MoreVertIcon,
  PersonIcon,
  PictureAsPdfIcon,
  SaveIcon,
  SearchIcon,
  SellIcon,
  ShieldIcon,
  StarIcon,
  TableChartIcon,
  UploadIcon,
  VerifiedIcon,
  VisibilityIcon,
} from "../icons";
import { DOC_TYPE_LABEL, OpenFileButton, UploadDocumentForm, fileKind } from "./matter-ui";
import { caseRef } from "./cases";
import type { DocumentKind } from "./sample-data";
import { Card, Chip, ViewAll } from "./ui";

// Documents (screen 37) and Document Details (43; design-variants B10), from the files on the advocate's matters. Every
// file on a matter is visible to both the advocate and the client. Opening or downloading a file asks for a fresh
// presigned link (valid 10 minutes). A file is addressed by its id plus ?matter=<matter id>, since the API reads files
// per matter.

const KIND: Record<DocumentKind, { icon: (size: number) => React.ReactNode }> = {
  PDF: { icon: (s) => <PictureAsPdfIcon size={s} className="text-[#e53935]" /> },
  DOCX: { icon: (s) => <DescriptionIcon size={s} className="text-[#2563c9]" /> },
  ZIP: { icon: (s) => <FolderZipIcon size={s} className="text-[#a86b00]" /> },
  XLSX: { icon: (s) => <TableChartIcon size={s} className="text-[#14894a]" /> },
  JPG: { icon: (s) => <ImageIcon size={s} className="text-[#6d3fd1]" /> },
};

const kindIcon = (name: string, size: number) => KIND[fileKind(name)].icon(size);
export const documentHref = (matterId: string, documentId: string) => `/advocate/documents/${documentId}?matter=${matterId}`;

const TYPE_TONE = { petition: "blue", evidence: "green", id: "amber", record: "orange", other: "purple" } as const;

type Tab = { key: "all" | "mine" | "clients" | "templates"; label: string; icon: React.ReactNode; match: (d: MatterFile) => boolean };

const iconBtn = "flex size-9 items-center justify-center rounded-full text-brand hover:bg-mint";

export function DocumentsBrowser({ files, matters, me }: { files: MatterFile[]; matters: { id: string; title: string }[]; me: string }) {
  // "My Uploads" compares the uploader's display name, the only uploader field the API returns.
  const tabs: Tab[] = [
    { key: "all", label: "All Documents", icon: <DescriptionIcon size={20} />, match: () => true },
    { key: "mine", label: "My Uploads", icon: <UploadIcon size={20} />, match: (d) => d.uploadedBy === me },
    { key: "clients", label: "From Clients", icon: <PersonIcon size={20} />, match: (d) => d.uploadedBy !== me },
    // shortcut: the API has no templates; list them once it does.
    { key: "templates", label: "Templates", icon: <StarIcon size={20} />, match: () => false },
  ];
  const [tab, setTab] = useState<Tab["key"]>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(files[0]?.id);
  const [checked, setChecked] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const current = tabs.find((t) => t.key === tab) ?? tabs[0];
  const q = query.trim().toLowerCase();
  const rows = files.filter(current.match).filter((d) => !q || [d.name, d.matter.title, d.matter.clientName, caseRef(d.matter.id), DOC_TYPE_LABEL[d.docType]].some((v) => v?.toLowerCase().includes(q)));
  const selected = files.find((d) => d.id === selectedId);
  const allChecked = rows.length > 0 && rows.every((d) => checked.includes(d.id));
  const toggle = (id: string) => setChecked((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
      <div className="flex min-w-0 flex-col gap-5">
        {uploading && (
          <Card icon={<UploadIcon size={26} />} title="Upload Document">
            <div className="px-5 pt-1 pb-5"><UploadDocumentForm matters={matters} /></div>
          </Card>
        )}
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
          <div role="group" aria-label="Filter documents" className="flex flex-wrap gap-2 p-3">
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
                  {t.label}
                  {t.key !== "templates" && ` (${files.filter(t.match).length})`}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2 px-3 pb-3">
            <label className="flex min-w-0 flex-1 items-center rounded-xl border border-line px-3 py-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
              <span className="sr-only">Search documents</span>
              <SearchIcon size={20} className="mr-2 shrink-0 text-muted" />
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search documents..." className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted" />
            </label>
            {/* shortcut: no filter options designed yet (data-pending shows a notice); add a filter menu (type, case, date) when it is designed. */}
            <button type="button" data-pending="Filters" aria-label="Filter documents" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-mint text-brand hover:bg-mint-strong">
              <FilterListIcon size={22} />
            </button>
          </div>

          {rows.length === 0 ? (
            <p className="border-t border-line px-5 py-10 text-center text-sm text-muted">
              {tab === "templates" ? "No templates yet." : files.length === 0 ? "No documents yet. Files you or your clients upload to a case appear here." : "No documents match your search."}
            </p>
          ) : (
            <div className="overflow-x-auto px-2">
              <table className="w-full min-w-[720px] text-[14px]">
                <thead className="border-y border-line bg-[#f1f8f4]">
                  <tr>
                    <th className="w-10 px-3 py-2.5">
                      <input type="checkbox" aria-label="Select all documents" checked={allChecked} onChange={() => setChecked(allChecked ? [] : rows.map((d) => d.id))} className="size-4 accent-brand" />
                    </th>
                    {["File Name", "Case", "Type", "Uploaded", "Actions"].map((h) => <th key={h} className="px-3 py-2.5 text-left font-semibold whitespace-nowrap text-ink">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((d) => {
                    const active = d.id === selectedId;
                    return (
                      <tr key={d.id} className={`border-b border-line/70 last:border-0 ${active ? "bg-mint/60" : ""}`}>
                        <td className="px-3 py-3">
                          <input type="checkbox" aria-label={`Select ${d.name}`} checked={checked.includes(d.id)} onChange={() => toggle(d.id)} className="size-4 accent-brand" />
                        </td>
                        <td className="px-3 py-3">
                          <span className="flex items-center gap-3">
                            {kindIcon(d.name, 30)}
                            <span className="min-w-0">
                              <Link href={documentHref(d.matter.id, d.id)} className="block font-semibold break-all text-navy hover:text-brand hover:underline">{d.name}</Link>
                              <span className="text-[13px] text-body">By {d.uploadedBy}</span>
                            </span>
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <Link href={`/advocate/cases/${d.matter.id}`} className="block text-navy hover:text-brand hover:underline">{d.matter.title}</Link>
                          <span className="text-[13px] text-body">{caseRef(d.matter.id)}</span>
                        </td>
                        <td className="px-3 py-3"><Chip tone={TYPE_TONE[d.docType] ?? "green"}>{DOC_TYPE_LABEL[d.docType] ?? d.docType}</Chip></td>
                        <td className="px-3 py-3 whitespace-nowrap text-ink">{formatDate(d.uploadedAt)}<br />{formatTime(d.uploadedAt)}</td>
                        <td className="px-3 py-3">
                          <span className="flex items-center gap-1">
                            <button type="button" aria-pressed={active} aria-label={`Show details for ${d.name}`} onClick={() => setSelectedId(d.id)} className={`${iconBtn} bg-mint`}>
                              <VisibilityIcon size={20} />
                            </button>
                            <OpenFileButton matterId={d.matter.id} documentId={d.id} aria-label={`Download ${d.name}`} className={`${iconBtn} bg-mint`}><DownloadIcon size={20} /></OpenFileButton>
                            {/* shortcut: rename, move and delete have no API (data-pending shows a notice). */}
                            <button type="button" data-pending="More actions" aria-label={`More actions for ${d.name}`} className="flex size-9 items-center justify-center rounded-full text-ink hover:bg-mint"><MoreVertIcon size={22} /></button>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* The API returns every file at once, so there is one page. */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
            <nav aria-label="Document pages" className="flex items-center gap-2">
              <button type="button" aria-label="Previous page" disabled className="flex size-9 items-center justify-center rounded-full border border-line text-ink disabled:opacity-40"><ArrowBackIcon size={18} /></button>
              <span aria-current="page" className="flex size-9 items-center justify-center rounded-full bg-brand font-heading text-sm font-bold text-white">1</span>
              <button type="button" aria-label="Next page" disabled className="flex size-9 items-center justify-center rounded-full border border-line text-ink disabled:opacity-40"><ArrowForwardIcon size={18} /></button>
            </nav>
            <p className="text-sm text-ink">{rows.length ? `Showing 1–${rows.length} of ${rows.length} documents` : "No documents"}</p>
          </div>
        </section>

        <p className="flex items-center gap-3 rounded-2xl border border-line bg-[#f1f8f4] px-5 py-3.5 text-[15px] text-ink">
          <ShieldIcon size={28} className="shrink-0 text-brand" /> Your documents are secure and only accessible to you and the client on the case.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {selected && <SelectedDocument d={selected} />}
        <DocumentQuickActions uploading={uploading} onUpload={() => setUploading(!uploading)} messageHref={selected ? `/advocate/messages?matter=${selected.matter.id}` : undefined} onTemplates={() => setTab("templates")} />
      </div>
    </div>
  );
}

function SelectedDocument({ d }: { d: MatterFile }) {
  return (
    <Card icon={<InfoIcon size={26} />} title="Document Details">
      <div className="px-5 pt-2 pb-5">
        <div className="flex items-center gap-4">
          <span className="flex size-[104px] shrink-0 items-center justify-center rounded-2xl bg-[#f2f5f8]">{kindIcon(d.name, 64)}</span>
          <div className="min-w-0 space-y-0.5 text-[14px] text-ink">
            <p className="font-heading text-lg font-bold break-all text-navy">{d.name}</p>
            <p>Case: {d.matter.title}</p>
            <p>Type: {DOC_TYPE_LABEL[d.docType] ?? d.docType}</p>
            <p>Uploaded: {formatDateTime(d.uploadedAt)}</p>
            <p>By: {d.uploadedBy}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <OpenFileButton matterId={d.matter.id} documentId={d.id} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-3 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
            <DownloadIcon size={20} /> Download File
          </OpenFileButton>
          <Link href={documentHref(d.matter.id, d.id)} className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-brand px-3 py-2.5 font-heading text-sm font-bold text-navy hover:bg-mint">
            <VisibilityIcon size={20} className="text-brand" /> Preview
          </Link>
        </div>
      </div>
    </Card>
  );
}

// Tiles in QuickActions' style; some of them are buttons, so the shared link-only component doesn't fit. Files on a case
// are already shared with its client, so "Share with Client" opens that client's thread to tell them.
// shortcut: Manage Files has no API (data-pending shows a notice).
function DocumentQuickActions({ uploading, onUpload, messageHref, onTemplates }: { uploading: boolean; onUpload: () => void; messageHref?: string; onTemplates: () => void }) {
  const tile = "flex h-full w-full flex-col items-center gap-1.5 rounded-xl border border-line bg-[#f7faf8] px-2 py-3 text-center text-[13px] leading-tight text-ink hover:border-brand hover:bg-mint";
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-soft">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-navy">
        <BoltIcon size={22} className="text-brand" /> Quick Actions
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <li><button type="button" aria-expanded={uploading} onClick={onUpload} className={tile}><UploadIcon size={24} className="text-brand" /> Upload Document</button></li>
        <li>
          {messageHref ? (
            <Link href={messageHref} className={tile}><ChatIcon size={24} className="text-brand" /> Share with Client</Link>
          ) : (
            <button type="button" disabled className={`${tile} opacity-50`}><ChatIcon size={24} className="text-brand" /> Share with Client</button>
          )}
        </li>
        <li><button type="button" onClick={onTemplates} className={tile}><DescriptionIcon size={24} className="text-brand" /> Use Template</button></li>
        <li><button type="button" data-pending="File management" className={tile}><FolderIcon size={24} className="text-brand" /> Manage Files</button></li>
      </ul>
    </section>
  );
}

// ——— Document Details (43) ———

export function DocumentInformation({ d, matter }: { d: MatterDocument; matter: { id: string; title: string } }) {
  return (
    <Card icon={<InfoIcon size={26} />} title="Document Information">
      <div className="px-5 pt-2 pb-5">
        <div className="flex items-center gap-4 border-b border-line pb-4">
          <span className="flex size-[120px] shrink-0 items-center justify-center rounded-2xl bg-[#f2f5f8]">{kindIcon(d.name, 76)}</span>
          <div className="min-w-0 space-y-0.5 text-[14px] text-ink">
            <p className="flex items-center gap-1.5 font-heading text-lg font-bold break-all text-navy">
              {d.name} <VerifiedIcon size={20} className="shrink-0 text-[#14894a]" />
            </p>
            <p>Case: <Link href={`/advocate/cases/${matter.id}`} className="text-brand hover:underline">{matter.title}</Link></p>
            <p>Uploaded: {formatDateTime(d.uploadedAt)}</p>
            <p>By: {d.uploadedBy}</p>
          </div>
        </div>
        <dl className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2.5 text-[15px] text-ink">
          <dt className="flex items-center gap-3"><DescriptionIcon size={20} className="text-brand" /> File Type</dt>
          <dd>{fileKind(d.name) === "JPG" ? "Image" : fileKind(d.name) === "PDF" ? "PDF" : "File"}</dd>
          <dt className="flex items-center gap-3"><SellIcon size={20} className="text-brand" /> Category</dt>
          <dd><Chip tone={TYPE_TONE[d.docType] ?? "green"}>{DOC_TYPE_LABEL[d.docType] ?? d.docType}</Chip></dd>
        </dl>
      </div>
    </Card>
  );
}

// shortcut: delete has no API (data-pending shows a notice); wire it with a confirm step when it does.
export function DocumentActions({ d, matterId }: { d: MatterDocument; matterId: string }) {
  const outline = "inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] px-3 py-2.5 font-heading text-sm font-bold";
  return (
    <Card icon={<BoltIcon size={26} />} title="Quick Actions">
      <div className="grid grid-cols-1 gap-3 px-5 pt-2 pb-5 min-[400px]:grid-cols-2">
        <a href="#document-preview" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-3 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
          <VisibilityIcon size={20} /> Preview
        </a>
        <OpenFileButton matterId={matterId} documentId={d.id} className={`${outline} border-brand text-navy hover:bg-mint`}><DownloadIcon size={20} className="text-brand" /> Download</OpenFileButton>
        <Link href={`/advocate/messages?matter=${matterId}`} className={`${outline} border-brand text-navy hover:bg-mint`}><ChatIcon size={20} className="text-brand" /> Message Client</Link>
        <button type="button" data-pending="Deleting files" className={`${outline} border-[#e98b8b] text-[#c62828] hover:bg-[#fdeaea]`}><DeleteIcon size={20} /> Delete File</button>
      </div>
    </Card>
  );
}

/**
 * The stored file itself inside the viewer: images inline, PDFs in the browser's PDF viewer, anything else as a download
 * prompt. `url` is a presigned link fetched for this render (valid 10 minutes); reload the page for a fresh one.
 */
export function FilePreview({ name, url }: { name: string; url: string | null }) {
  const kind = fileKind(name);
  if (url && kind === "JPG") return <Image src={url} alt={name} width={1200} height={1600} unoptimized className="mx-auto h-auto w-full bg-white shadow-card" />;
  if (url && kind === "PDF") return <iframe src={url} title={`${name} preview`} className="h-[720px] w-full bg-white shadow-card" />;
  return (
    <div className="flex flex-col items-center gap-3 bg-white px-6 py-16 text-center text-ink shadow-card">
      {kindIcon(name, 64)}
      <p className="font-heading font-bold text-navy">{url ? "No preview for this file type" : "This file couldn't be loaded"}</p>
      <p className="text-sm text-body">{url ? "Download it to open it on your device." : "Reload the page to try again."}</p>
    </div>
  );
}

export function RelatedFiles({ d, docs, matterId }: { d: MatterDocument; docs: MatterDocument[]; matterId: string }) {
  const related = docs.filter((x) => x.id !== d.id);
  return (
    <Card icon={<AttachFileIcon size={26} />} title={`Related Files (${related.length})`} action={<ViewAll href="/advocate/documents" />}>
      {related.length === 0 ? (
        <p className="px-5 pt-2 pb-5 text-sm text-body">No other files for this case.</p>
      ) : (
        <ul className="px-4 pb-2">
          {related.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line py-3 last:border-0">
              <span className="flex min-w-0 flex-1 items-center gap-3">
                {kindIcon(r.name, 26)}
                <Link href={documentHref(matterId, r.id)} className="truncate font-semibold text-navy hover:text-brand hover:underline">{r.name}</Link>
              </span>
              <span className="text-[13px] text-body">{formatDateTime(r.uploadedAt)} • {r.uploadedBy}</span>
              <span className="flex items-center">
                <OpenFileButton matterId={matterId} documentId={r.id} aria-label={`Download ${r.name}`} className={iconBtn}><DownloadIcon size={20} /></OpenFileButton>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// shortcut: notes are not saved yet (no backend, data-pending shows a notice); keep them private to the advocate when wiring it up.
export function DocumentNotes() {
  return (
    <Card icon={<EditNoteIcon size={26} />} title="Notes">
      <div className="px-5 pt-2 pb-5">
        <label htmlFor="document-notes" className="sr-only">Private notes</label>
        <textarea id="document-notes" rows={4} placeholder="Add your private notes about this document..." className="w-full resize-y rounded-xl border border-line px-4 py-3 text-[15px] text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20" />
        <div className="mt-3 flex justify-end">
          <button type="button" data-pending="Saving notes" className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
            <SaveIcon size={18} /> Save Note
          </button>
        </div>
      </div>
    </Card>
  );
}
