"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  AttachFileIcon,
  BoltIcon,
  DeleteIcon,
  DescriptionIcon,
  DownloadIcon,
  EditNoteIcon,
  FilterListIcon,
  FolderIcon,
  FolderZipIcon,
  GroupsIcon,
  ImageIcon,
  InfoIcon,
  MoreVertIcon,
  PictureAsPdfIcon,
  PieChartIcon,
  SaveIcon,
  SearchIcon,
  SellIcon,
  ShareIcon,
  ShieldIcon,
  StarIcon,
  TableChartIcon,
  UploadIcon,
  VerifiedIcon,
  VisibilityIcon,
} from "../icons";
import { type Case, type CaseDocument, type DocumentKind, CASES, DOCUMENTS, findCase, findClient, formatSize } from "./sample-data";
import { Card, Chip, ViewAll } from "./ui";

// Documents (screen 37) and Document Details (43; design-variants B10). Client-side for the tabs, search, selected row and
// the viewer's zoom. Anything that needs file storage (upload, download, delete, print) renders as in the mockups only.

const ME = "Ayesha Khan";

const KIND: Record<DocumentKind, { icon: (size: number) => React.ReactNode }> = {
  PDF: { icon: (s) => <PictureAsPdfIcon size={s} className="text-[#e53935]" /> },
  DOCX: { icon: (s) => <DescriptionIcon size={s} className="text-[#2563c9]" /> },
  ZIP: { icon: (s) => <FolderZipIcon size={s} className="text-[#a86b00]" /> },
  XLSX: { icon: (s) => <TableChartIcon size={s} className="text-[#14894a]" /> },
  JPG: { icon: (s) => <ImageIcon size={s} className="text-[#6d3fd1]" /> },
};

// Case-type chip colours in the table (the mockup's blue, green and purple; purple isn't a chip tone, so orange).
const CASE_TONE: Record<string, "blue" | "green" | "amber" | "orange"> = {
  "Property Dispute": "blue",
  "Family Law": "green",
  "Consumer Rights": "orange",
  "Property Law": "amber",
};

const caseOf = (d: CaseDocument) => CASES.find((c) => c.id === d.caseId);
const datePart = (at: string) => at.split(" · ")[0];
const timePart = (at: string) => at.split(" · ")[1] ?? "";

const TABS = [
  { key: "all", label: "All Documents", icon: <DescriptionIcon size={20} />, match: () => true },
  { key: "mine", label: "My Uploads", icon: <UploadIcon size={20} />, match: (d: CaseDocument) => d.uploadedBy === ME },
  { key: "shared", label: "Shared", icon: <ShareIcon size={20} />, match: (d: CaseDocument) => d.sharedWithClient },
  // shortcut: there are no templates in the sample data; list them from the documents API.
  { key: "templates", label: "Templates", icon: <StarIcon size={20} />, match: () => false },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const iconBtn = "flex size-9 items-center justify-center rounded-full text-brand hover:bg-mint";

export function DocumentsBrowser() {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(DOCUMENTS[0]?.id);
  const [checked, setChecked] = useState<string[]>([]);

  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const q = query.trim().toLowerCase();
  const rows = DOCUMENTS.filter(current.match).filter((d) => {
    const c = caseOf(d);
    return !q || [d.name, d.kind, c?.ref, c?.type].some((v) => v?.toLowerCase().includes(q));
  });
  const selected = DOCUMENTS.find((d) => d.id === selectedId);
  const allChecked = rows.length > 0 && rows.every((d) => checked.includes(d.id));
  const toggle = (id: string) => setChecked((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
      <div className="flex min-w-0 flex-col gap-5">
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
          <div role="group" aria-label="Filter documents" className="flex flex-wrap gap-2 p-3">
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
                  {t.label}
                  {t.key !== "templates" && ` (${DOCUMENTS.filter(t.match).length})`}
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
            {/* shortcut: no filter options designed yet (data-pending shows a notice); add a filter menu (type, case, date) with the documents API. */}
            <button type="button" data-pending="Filters" aria-label="Filter documents" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-mint text-brand hover:bg-mint-strong">
              <FilterListIcon size={22} />
            </button>
          </div>

          {rows.length === 0 ? (
            <p className="border-t border-line px-5 py-10 text-center text-sm text-muted">
              {tab === "templates" ? "No templates yet." : "No documents match your search."}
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
                    const c = caseOf(d);
                    const active = d.id === selectedId;
                    return (
                      <tr key={d.id} className={`border-b border-line/70 last:border-0 ${active ? "bg-mint/60" : ""}`}>
                        <td className="px-3 py-3">
                          <input type="checkbox" aria-label={`Select ${d.name}`} checked={checked.includes(d.id)} onChange={() => toggle(d.id)} className="size-4 accent-brand" />
                        </td>
                        <td className="px-3 py-3">
                          <span className="flex items-center gap-3">
                            {KIND[d.kind].icon(30)}
                            <span className="min-w-0">
                              <Link href={`/advocate/documents/${d.id}`} className="block font-semibold text-navy hover:text-brand hover:underline">{d.name}</Link>
                              <span className="text-[13px] text-body">{c?.ref}</span>
                            </span>
                          </span>
                        </td>
                        <td className="px-3 py-3">{c && <Chip tone={CASE_TONE[c.type] ?? "green"}>{c.type}</Chip>}</td>
                        <td className="px-3 py-3 text-ink">{d.kind}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-ink">{datePart(d.uploaded)}<br />{timePart(d.uploaded)}</td>
                        <td className="px-3 py-3">
                          <span className="flex items-center gap-1">
                            <button type="button" aria-pressed={active} aria-label={`Show details for ${d.name}`} onClick={() => setSelectedId(d.id)} className={`${iconBtn} bg-mint`}>
                              <VisibilityIcon size={20} />
                            </button>
                            {/* shortcut: download and the row menu need file storage (data-pending shows a notice); wire them to the documents API. */}
                            <button type="button" data-pending="Downloads" aria-label={`Download ${d.name}`} className={`${iconBtn} bg-mint`}><DownloadIcon size={20} /></button>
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

          {/* All sample documents fit one page. */}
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
          <ShieldIcon size={28} className="shrink-0 text-brand" /> Your documents are secure and only accessible to authorized parties.
        </p>
      </div>

      <div className="flex flex-col gap-5">
        {selected && <SelectedDocument d={selected} />}
        <DocumentQuickActions shareHref={selected ? shareHref(selected) : undefined} onTemplates={() => setTab("templates")} />
        <StorageUsage />
      </div>
    </div>
  );
}

function shareHref(d: CaseDocument) {
  const clientId = findCase(d.caseId)?.clientId;
  return clientId ? `/advocate/clients/${clientId}/communication` : undefined;
}

function SelectedDocument({ d }: { d: CaseDocument }) {
  const c = caseOf(d);
  return (
    <Card icon={<InfoIcon size={26} />} title="Document Details">
      <div className="px-5 pt-2 pb-5">
        <div className="flex items-center gap-4">
          <span className="flex size-[104px] shrink-0 items-center justify-center rounded-2xl bg-[#f2f5f8]">{KIND[d.kind].icon(64)}</span>
          <div className="min-w-0 space-y-0.5 text-[14px] text-ink">
            <p className="font-heading text-lg font-bold break-words text-navy">{d.name}</p>
            <p>Case: {c?.ref}</p>
            <p>Type: {d.category}</p>
            <p>Uploaded: {d.uploaded.replace(" · ", " • ")}</p>
            <p>Size: {formatSize(d.sizeKb)}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {/* shortcut: download needs file storage (data-pending shows a notice); wire it to the documents API. */}
          <button type="button" data-pending="Downloads" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-3 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
            <DownloadIcon size={20} /> Download File
          </button>
          <Link href={`/advocate/documents/${d.id}`} className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-brand px-3 py-2.5 font-heading text-sm font-bold text-navy hover:bg-mint">
            <VisibilityIcon size={20} className="text-brand" /> Preview
          </Link>
        </div>
      </div>
    </Card>
  );
}

// Tiles in QuickActions' style; two of them are buttons, so the shared link-only component doesn't fit.
// shortcut: Upload Document and Manage Files need file storage (data-pending shows a notice); wire them to the documents API.
function DocumentQuickActions({ shareHref, onTemplates }: { shareHref?: string; onTemplates: () => void }) {
  const tile = "flex h-full w-full flex-col items-center gap-1.5 rounded-xl border border-line bg-[#f7faf8] px-2 py-3 text-center text-[13px] leading-tight text-ink hover:border-brand hover:bg-mint";
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-soft">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-navy">
        <BoltIcon size={22} className="text-brand" /> Quick Actions
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <li><button type="button" data-pending="Uploads" className={tile}><UploadIcon size={24} className="text-brand" /> Upload Document</button></li>
        <li>
          {shareHref ? (
            <Link href={shareHref} className={tile}><GroupsIcon size={24} className="text-brand" /> Share with Client</Link>
          ) : (
            <button type="button" disabled className={`${tile} opacity-50`}><GroupsIcon size={24} className="text-brand" /> Share with Client</button>
          )}
        </li>
        <li><button type="button" onClick={onTemplates} className={tile}><DescriptionIcon size={24} className="text-brand" /> Use Template</button></li>
        <li><button type="button" data-pending="File management" className={tile}><FolderIcon size={24} className="text-brand" /> Manage Files</button></li>
      </ul>
    </section>
  );
}

// shortcut: storage figures are sample values; read them from the account's storage quota.
function StorageUsage() {
  const used = 48;
  return (
    <Card icon={<PieChartIcon size={26} />} title="Storage Usage">
      <div className="px-5 pt-2 pb-5">
        <div className="flex items-center gap-4">
          <div role="progressbar" aria-label="Storage used" aria-valuenow={used} aria-valuemin={0} aria-valuemax={100} className="h-3 flex-1 overflow-hidden rounded-full bg-[#e6ece8]">
            <div className="h-full rounded-full bg-[#14894a]" style={{ width: `${used}%` }} />
          </div>
          <span className="font-heading text-[15px] font-bold whitespace-nowrap text-navy">2.4 GB / 5 GB</span>
        </div>
        <p className="mt-2 text-sm text-ink">{used}% Used</p>
      </div>
    </Card>
  );
}

// ——— Document Details (43) ———

export function DocumentInformation({ d }: { d: CaseDocument }) {
  const c = caseOf(d);
  return (
    <Card icon={<InfoIcon size={26} />} title="Document Information">
      <div className="px-5 pt-2 pb-5">
        <div className="flex items-center gap-4 border-b border-line pb-4">
          <span className="flex size-[120px] shrink-0 items-center justify-center rounded-2xl bg-[#f2f5f8]">{KIND[d.kind].icon(76)}</span>
          <div className="min-w-0 space-y-0.5 text-[14px] text-ink">
            <p className="flex items-center gap-1.5 font-heading text-lg font-bold break-words text-navy">
              {d.name} <VerifiedIcon size={20} className="shrink-0 text-[#14894a]" />
            </p>
            <p>Case: {c ? <Link href={`/advocate/cases/${c.id}`} className="text-brand hover:underline">{c.ref}</Link> : "—"}</p>
            <p>Uploaded: {d.uploaded.replace(" · ", " • ")}</p>
            <p>By: {d.uploadedBy}</p>
          </div>
        </div>
        <dl className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2.5 text-[15px] text-ink">
          <dt className="flex items-center gap-3"><FolderIcon size={20} className="text-brand" /> File Size</dt>
          <dd>{formatSize(d.sizeKb)}</dd>
          <dt className="flex items-center gap-3"><DescriptionIcon size={20} className="text-brand" /> File Type</dt>
          <dd>{d.kind}</dd>
          <dt className="flex items-center gap-3"><SellIcon size={20} className="text-brand" /> Category</dt>
          <dd><Chip tone="green">{d.category}</Chip></dd>
        </dl>
      </div>
    </Card>
  );
}

// shortcut: download and delete need file storage (delete also a confirm step; data-pending shows a notice); wire them to the documents API.
export function DocumentActions({ d }: { d: CaseDocument }) {
  const share = shareHref(d);
  const outline = "inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] px-3 py-2.5 font-heading text-sm font-bold";
  return (
    <Card icon={<BoltIcon size={26} />} title="Quick Actions">
      <div className="grid grid-cols-1 gap-3 px-5 pt-2 pb-5 min-[400px]:grid-cols-2">
        <a href="#document-preview" className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-3 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
          <VisibilityIcon size={20} /> Preview
        </a>
        <button type="button" data-pending="Downloads" className={`${outline} border-brand text-navy hover:bg-mint`}><DownloadIcon size={20} className="text-brand" /> Download</button>
        {share && <Link href={share} className={`${outline} border-brand text-navy hover:bg-mint`}><ShareIcon size={20} className="text-brand" /> Share with Client</Link>}
        <button type="button" data-pending="Deleting files" className={`${outline} border-[#e98b8b] text-[#c62828] hover:bg-[#fdeaea]`}><DeleteIcon size={20} /> Delete File</button>
      </div>
    </Card>
  );
}

// The document rendered as an HTML page until real files are stored: letterhead, title, case reference and the case summary.
export function DocumentPage({ d }: { d: CaseDocument }) {
  const c: Case | undefined = findCase(d.caseId);
  const client = c ? findClient(c.clientId) : undefined;
  return (
    <article aria-label={`${d.name} preview`} className="relative overflow-hidden bg-white px-6 py-8 text-ink shadow-card sm:px-10">
      <span aria-hidden className="absolute -top-16 -right-16 size-40 rotate-45 bg-linear-to-b from-[#1d7a55] to-brand" />
      <span aria-hidden className="absolute -bottom-20 -left-20 size-40 rotate-45 bg-mint-strong" />
      <div className="relative">
        <Image src="/images/wakeel-connect-logo.png" alt="WakeelConnect" width={186} height={60} sizes="186px" className="h-auto w-[150px] sm:w-[186px]" />
        <hr className="my-4 border-t-2 border-brand" />
        <h3 className="text-center font-heading text-2xl font-extrabold text-navy">{d.name.replace(/\.[^.]+$/, "")}</h3>
        {c && (
          <>
            <p className="mt-1 text-center font-heading font-bold text-navy">{c.title}</p>
            <p className="text-center text-sm">Case {c.ref}</p>
            <h4 className="mt-5 font-heading font-bold text-navy">1. Case Summary</h4>
            <p className="mt-1 pl-5 text-sm leading-relaxed">{c.summary}</p>
            <h4 className="mt-4 font-heading font-bold text-navy">2. Case Details</h4>
            <ul className="mt-1 list-disc pl-10 text-sm leading-relaxed">
              {client && <li>Client: {client.name}</li>}
              <li>Court: {c.court}</li>
              <li>Status: {c.status}</li>
              {c.nextHearing && <li>Next hearing: {c.nextHearing}</li>}
            </ul>
          </>
        )}
      </div>
    </article>
  );
}

export function RelatedFiles({ d }: { d: CaseDocument }) {
  const related = DOCUMENTS.filter((x) => x.caseId === d.caseId && x.id !== d.id);
  return (
    <Card icon={<AttachFileIcon size={26} />} title={`Related Files (${related.length})`} action={<ViewAll href="/advocate/documents" />}>
      {related.length === 0 ? (
        <p className="px-5 pt-2 pb-5 text-sm text-body">No other files for this case.</p>
      ) : (
        <ul className="px-4 pb-2">
          {related.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line py-3 last:border-0">
              <span className="flex min-w-0 flex-1 items-center gap-3">
                {KIND[r.kind].icon(26)}
                <Link href={`/advocate/documents/${r.id}`} className="truncate font-semibold text-navy hover:text-brand hover:underline">{r.name}</Link>
              </span>
              <span className="text-[13px] text-body">{r.uploaded.replace(" · ", " • ")} • {formatSize(r.sizeKb)}</span>
              <span className="flex items-center">
                {/* shortcut: download and the menu need file storage (data-pending shows a notice); wire them to the documents API. */}
                <button type="button" data-pending="Downloads" aria-label={`Download ${r.name}`} className={iconBtn}><DownloadIcon size={20} /></button>
                <button type="button" data-pending="More actions" aria-label={`More actions for ${r.name}`} className="flex size-9 items-center justify-center rounded-full text-ink hover:bg-mint"><MoreVertIcon size={20} /></button>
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
