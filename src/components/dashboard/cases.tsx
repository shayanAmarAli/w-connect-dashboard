"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AccountBalanceIcon,
  ArrowForwardIcon,
  BalanceIcon,
  BarChartIcon,
  BoltIcon,
  CalendarMonthIcon,
  CallIcon,
  ChatIcon,
  CheckCircleIcon,
  DeleteIcon,
  DescriptionIcon,
  DownloadIcon,
  EditNoteIcon,
  FlagIcon,
  GavelIcon,
  LockIcon,
  MailIcon,
  PauseCircleIcon,
  PersonIcon,
  SaveIcon,
  ScheduleIcon,
  SearchIcon,
  SendIcon,
  ShieldIcon,
  UploadIcon,
  VisibilityIcon,
} from "../icons";
import { messageHref } from "./clients-data";
import { CASES, type Case, type CaseDocument, type CaseStatus, type Client, DOCUMENTS, findClient, formatSize } from "./sample-data";
import { Avatar, Card, Chip, DocIcon } from "./ui";

// My Cases (screen 33) and Case Details (34). Tabs, search and the selected-case preview work in the browser; actions that
// need a backend (add an update, upload, download, delete, schedule a hearing, save a note) render as in the mockups.

const CASE_TONE = { "In Progress": "blue", Pending: "amber", "On Hold": "orange", Resolved: "green" } as const;

export function CaseStatusChip({ status }: { status: CaseStatus }) {
  return <Chip tone={CASE_TONE[status]}>{status}</Chip>;
}

const isActive = (c: Case) => c.status === "In Progress" || c.status === "Pending";

// "Completed" in the tabs and tiles is the Resolved status (the mockup's own wording).
const TABS = [
  { key: "all", label: "All Cases", icon: <BalanceIcon size={20} />, match: () => true },
  { key: "active", label: "Active", icon: <span aria-hidden className="size-2.5 rounded-full bg-[#14894a] ring-4 ring-[#d4eedd]" />, match: isActive },
  { key: "completed", label: "Completed", icon: <CheckCircleIcon size={20} className="text-[#14894a]" />, match: (c: Case) => c.status === "Resolved" },
  { key: "hold", label: "On Hold", icon: <PauseCircleIcon size={20} className="text-[#f08a00]" />, match: (c: Case) => c.status === "On Hold" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const th = "px-3 py-3 text-left font-heading text-[15px] font-bold whitespace-nowrap text-navy";
const td = "px-3 py-3 align-middle";
const iconLink = "flex size-9 items-center justify-center rounded-full bg-mint text-brand hover:bg-mint-strong";

// Case table with status tabs and search, plus the preview of the selected row underneath (as in the mockup).
// shortcut: all five sample cases fit one page, so there is no pagination; add it with the cases API.
export function CaseBrowser() {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(CASES[0].id);

  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const q = query.trim().toLowerCase();
  const rows = CASES.filter(current.match).filter((c) => !q || [c.title, c.ref, c.type, findClient(c.clientId)?.name ?? ""].some((s) => s.toLowerCase().includes(q)));
  const selected = CASES.find((c) => c.id === selectedId) ?? CASES[0];

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-3">
          <div role="group" aria-label="Filter cases" className="flex flex-wrap gap-2">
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
                  {t.label} ({CASES.filter(t.match).length})
                </button>
              );
            })}
          </div>
          <label className="flex min-w-0 flex-1 basis-56 items-center gap-2 rounded-full border border-line px-4 py-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
            <SearchIcon size={20} className="shrink-0 text-muted" />
            <span className="sr-only">Search cases</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search cases..." className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted" />
          </label>
        </div>
        {rows.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">No cases match{q ? ` "${query.trim()}"` : ""}.</p>
        ) : (
          <div className="overflow-x-auto px-2">
            <table className="w-full min-w-[720px] text-[14px]">
              <thead className="border-b border-line bg-[#f4faf6]">
                <tr>
                  {["#", "Case Title", "Client", "Status", "Last Update", "Actions"].map((h) => <th key={h} className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((c, i) => {
                  const client = findClient(c.clientId);
                  const isSelected = c.id === selected.id;
                  const [date, time] = c.lastUpdate.split(" · ");
                  return (
                    <tr key={c.id} className={`border-b border-line/70 last:border-0 ${isSelected ? "bg-mint/60" : ""}`}>
                      <td className={`${td} font-semibold text-navy`}>{i + 1}</td>
                      <td className={td}>
                        <button type="button" aria-pressed={isSelected} onClick={() => setSelectedId(c.id)} className="text-left hover:text-brand" title="Show in the case preview">
                          <span className="block font-heading text-[15px] font-bold text-navy">{c.title}</span>
                          <span className="block text-[13px] text-body">{c.ref}</span>
                        </button>
                      </td>
                      <td className={td}>
                        {client && (
                          <span className="flex items-center gap-2.5 whitespace-nowrap">
                            <Avatar name={client.name} photo={client.photo} size={40} />
                            {client.name}
                          </span>
                        )}
                      </td>
                      <td className={td}><CaseStatusChip status={c.status} /></td>
                      <td className={`${td} whitespace-nowrap`}>{date}<br />{time}</td>
                      <td className={td}>
                        <span className="flex gap-2">
                          <Link href={`/advocate/cases/${c.id}`} aria-label={`View ${c.title}`} className={iconLink}><VisibilityIcon size={20} /></Link>
                          <Link href="/advocate/documents" aria-label="Documents" className={iconLink}><DescriptionIcon size={20} /></Link>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="border-t border-line px-5 py-3 text-sm text-ink">Showing {rows.length} of {CASES.length} cases</p>
      </section>
      <SelectedCase c={selected} />
    </>
  );
}

function SelectedCase({ c }: { c: Case }) {
  const client = findClient(c.clientId);
  const href = `/advocate/cases/${c.id}`;
  return (
    <Card icon={<BalanceIcon size={26} />} title="Case Details (Selected Case)">
      <div aria-live="polite" className="flex flex-wrap items-center gap-5 px-5 pt-2 pb-5">
        <span aria-hidden className="flex size-24 shrink-0 items-center justify-center rounded-full bg-mint-strong text-gold">
          <BalanceIcon size={52} />
        </span>
        <div className="min-w-[200px] flex-1">
          <p className="font-heading text-[15px] font-bold text-navy">
            {c.title} <span className="ml-1 font-sans font-normal text-body">{c.ref}</span>
          </p>
          <p className="mt-1 line-clamp-2 text-sm text-ink">{c.summary}</p>
          <Link href={href} className="mt-1.5 inline-flex items-center gap-1 font-heading text-sm font-bold text-brand hover:underline">
            Read More <ArrowForwardIcon size={16} />
          </Link>
        </div>
        <dl className="flex flex-col gap-3 text-sm sm:border-l sm:border-line sm:pl-5">
          <div className="flex items-start gap-2.5">
            <PersonIcon size={22} className="text-brand" />
            <div><dt className="text-body">Client</dt><dd className="font-medium text-navy">{client?.name ?? "—"}</dd></div>
          </div>
          <div className="flex items-start gap-2.5">
            <CalendarMonthIcon size={22} className="text-brand" />
            <div><dt className="text-body">Next Hearing</dt><dd className="font-medium text-navy">{c.nextHearing ?? "Not scheduled"}</dd></div>
          </div>
        </dl>
        <Link href={href} className="inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 font-heading text-sm font-bold whitespace-nowrap text-white hover:bg-brand-deep">
          View Full Details <ArrowForwardIcon size={18} />
        </Link>
      </div>
    </Card>
  );
}

export function CaseOverviewStats() {
  const tiles = [
    { label: "Total Cases", value: CASES.length, icon: <BalanceIcon size={30} className="text-brand" />, bg: "bg-[#f4faf6]" },
    { label: "Active", value: CASES.filter(isActive).length, icon: <ShieldIcon size={30} className="text-[#14894a]" />, bg: "bg-[#f4faf6]" },
    { label: "Completed", value: CASES.filter((c) => c.status === "Resolved").length, icon: <FlagIcon size={30} className="text-[#6d3fd1]" />, bg: "bg-[#f3eeff]" },
    { label: "On Hold", value: CASES.filter((c) => c.status === "On Hold").length, icon: <PauseCircleIcon size={30} className="text-[#f08a00]" />, bg: "bg-[#fff6e6]" },
  ];
  return (
    <Card icon={<BarChartIcon size={26} />} title="Case Overview">
      <dl className="grid grid-cols-2 gap-2.5 px-4 pt-1 pb-4 sm:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className={`flex flex-col items-center rounded-xl border border-line px-2 py-3 text-center ${t.bg}`}>
            {t.icon}
            <dd className="mt-1 font-heading text-2xl font-extrabold text-navy">{t.value}</dd>
            <dt className="text-[13px] text-ink">{t.label}</dt>
          </div>
        ))}
      </dl>
    </Card>
  );
}

// ——— Case Details (34) ———

const DETAIL_TABS = [
  { key: "overview", label: "Case Overview", icon: <ChatIcon size={20} /> },
  { key: "documents", label: "Documents", icon: <DescriptionIcon size={20} /> },
  { key: "timeline", label: "Timeline", icon: <ScheduleIcon size={20} /> },
  { key: "client", label: "Client Details", icon: <PersonIcon size={20} /> },
  { key: "notes", label: "Notes", icon: <EditNoteIcon size={20} /> },
] as const;

type DetailTab = (typeof DETAIL_TABS)[number]["key"];

const linkButton = "inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline";

export function CaseDetails({ c }: { c: Case }) {
  const [tab, setTab] = useState<DetailTab>("overview");
  const docs = DOCUMENTS.filter((d) => d.caseId === c.id);
  const client = findClient(c.clientId);

  return (
    <>
      {/* Case summary, by the card's own width (container query):
          - small: the status sits in the Case ID box, the title below it, then a "Last Updated" footer;
          - from 560px: Case ID box | title | status in one row, footer below;
          - from 760px: one row, with the status and "Updated" date stacked on the right and no footer. */}
      <section className="@container rounded-2xl border border-line bg-white p-4 shadow-soft">
        <div className="flex flex-col gap-4 @min-[560px]:flex-row @min-[560px]:items-center @min-[560px]:gap-5">
          <div className="rounded-xl bg-mint px-5 py-3 @min-[560px]:shrink-0">
            <p className="flex items-center justify-between gap-3 text-sm text-ink">
              Case ID
              <span className="@min-[560px]:hidden"><CaseStatusChip status={c.status} /></span>
            </p>
            <p className="font-heading text-2xl font-extrabold text-navy">{c.ref}</p>
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-heading text-xl font-bold text-navy">{c.title}</h2>
            <p className="mt-0.5 text-[15px] text-ink">{c.type} · {c.court}</p>
          </div>
          <div className="hidden shrink-0 flex-col items-end gap-1.5 @min-[560px]:flex">
            <CaseStatusChip status={c.status} />
            <p className="hidden text-[13px] text-body @min-[760px]:block">Updated: {c.lastUpdate}</p>
          </div>
        </div>
        <p className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-[13px] text-body @min-[760px]:hidden">
          <ScheduleIcon size={18} className="shrink-0 text-brand" /> Last Updated: {c.lastUpdate}
        </p>
      </section>

      <div role="group" aria-label="Case sections" className="flex flex-wrap gap-2">
        {DETAIL_TABS.map((t) => {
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
            </button>
          );
        })}
      </div>

      {tab === "overview" && (
        <>
          <Card icon={<DescriptionIcon size={26} />} title="Case Overview">
            <div className="px-5 pt-1 pb-5">
              <p className="text-[15px] text-ink">{c.summary}</p>
              <dl className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-3 sm:divide-x sm:divide-line">
                {[
                  { label: "Next Hearing", value: c.nextHearing ?? "Not scheduled", icon: <CalendarMonthIcon size={28} /> },
                  { label: "Court", value: c.court, icon: <AccountBalanceIcon size={28} /> },
                  { label: "Case Type", value: c.type, icon: <GavelIcon size={28} /> },
                ].map((f) => (
                  <div key={f.label} className="flex items-start gap-3 sm:justify-center sm:px-3">
                    <span className="text-brand">{f.icon}</span>
                    <div>
                      <dt className="font-heading font-bold text-navy">{f.label}</dt>
                      <dd className="text-[15px] text-ink">{f.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </Card>
          <CaseTimeline c={c} action={<button type="button" onClick={() => setTab("timeline")} className={linkButton}>View Full Timeline <ArrowForwardIcon size={18} /></button>} />
          {/* View All sits in the header from sm; on phones it is a full-width footer row instead. */}
          <Card icon={<DescriptionIcon size={26} />} title="Related Documents" action={<button type="button" onClick={() => setTab("documents")} className={`${linkButton} max-sm:hidden`}>View All <ArrowForwardIcon size={18} /></button>}>
            <DocumentRows docs={docs.slice(0, 2)} />
            <button type="button" onClick={() => setTab("documents")} className="flex w-full items-center justify-between border-t border-line px-5 py-4 font-heading text-sm font-bold text-brand hover:underline sm:hidden">
              View All <ArrowForwardIcon size={18} />
            </button>
          </Card>
        </>
      )}
      {tab === "documents" && (
        <Card icon={<DescriptionIcon size={26} />} title="Documents">
          <DocumentRows docs={docs} />
        </Card>
      )}
      {tab === "timeline" && <CaseTimeline c={c} />}
      {tab === "client" && client && <ClientDetailsPanel client={client} />}
      {tab === "notes" && <CaseNotes />}
    </>
  );
}

function CaseTimeline({ c, action }: { c: Case; action?: React.ReactNode }) {
  return (
    <Card icon={<ScheduleIcon size={26} />} title="Case Progress Timeline" action={action}>
      <ol className="px-5 pb-2">
        {c.timeline.map((e) => (
          <li key={e.at} className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line py-3 text-[14px] last:border-0">
            <span className="flex w-[200px] items-center gap-3 text-ink">
              <CheckCircleIcon size={22} className={e.status === "Completed" ? "text-[#14894a]" : "text-[#2563c9]"} />
              {e.at}
            </span>
            <span className="min-w-0 flex-1 text-ink">{e.text}</span>
            <Chip tone={e.status === "Completed" ? "green" : "blue"}>{e.status}</Chip>
          </li>
        ))}
      </ol>
    </Card>
  );
}

// shortcut: download and delete have no backend yet (data-pending shows a notice); wire them to the documents API (delete needs a confirm step).
function DocumentRows({ docs }: { docs: CaseDocument[] }) {
  // Narrow card (container query): the file takes the full first line, then Preview and Download as labelled pills and
  // Delete as a round icon (its label stays for screen readers and shows as a tooltip). From 400px: the name on the left
  // and all three labelled buttons beside it.
  // Under 300px (320px phones) the pills tighten (13px text, 16px icons, less padding) so all three fit on one row with
  // room to spare.
  const pill = "inline-flex items-center justify-center rounded-full border-[1.5px] border-line font-heading font-bold whitespace-nowrap text-navy hover:border-brand";
  const outline = `${pill} gap-1 px-1.5 py-1.5 text-[13px] [&_svg]:size-4 @min-[300px]:gap-1.5 @min-[300px]:[&_svg]:size-[18px] @min-[300px]:px-3.5 @min-[300px]:text-sm @min-[400px]:px-4`;
  const deleteButton = `${pill} size-9 gap-1.5 text-sm hover:border-[#d93636] @min-[400px]:size-auto @min-[400px]:px-4 @min-[400px]:py-1.5`;
  const label = "sr-only @min-[400px]:not-sr-only";
  if (docs.length === 0) return <p className="px-5 pt-1 pb-5 text-sm text-muted">No documents uploaded for this case yet.</p>;
  return (
    <ul className="@container px-5 pb-2">
      {docs.map((d) => (
        <li key={d.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line py-3 last:border-0">
          <span className="flex min-w-0 basis-full items-center gap-3 @min-[400px]:min-w-[200px] @min-[400px]:flex-1 @min-[400px]:basis-auto">
            <DocIcon kind={d.kind} size={34} />
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-medium text-navy">{d.name}</span>
              <span className="block text-[13px] text-body">{formatSize(d.sizeKb)} • {d.uploaded.split(" · ")[0]}</span>
            </span>
          </span>
          <span className="flex flex-wrap gap-1.5 @min-[300px]:gap-2">
            <Link href={`/advocate/documents/${d.id}`} className={outline}><VisibilityIcon size={18} className="text-brand" /> Preview</Link>
            <button type="button" data-pending="Downloads" className={outline}><DownloadIcon size={18} className="text-brand" /> Download</button>
            <button type="button" data-pending="Deleting files" title="Delete" className={deleteButton}><DeleteIcon size={18} className="text-[#d93636]" /> <span className={label}>Delete</span></button>
          </span>
        </li>
      ))}
    </ul>
  );
}

function ClientDetailsPanel({ client }: { client: Client }) {
  const rows = [
    ["Client ID", client.clientId],
    ["Phone", client.phone],
    ["Email", client.email],
    ["City", `${client.city}, Pakistan`],
    ["Client Since", client.since],
  ];
  return (
    <Card icon={<PersonIcon size={26} />} title="Client Details">
      <div className="flex flex-wrap items-start gap-5 px-5 pt-2 pb-5">
        <Avatar name={client.name} photo={client.photo} size={96} />
        <div className="min-w-[220px] flex-1">
          <p className="font-heading text-lg font-bold text-navy">{client.name}</p>
          <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-[15px]">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="font-semibold text-ink">{k}:</dt>
                <dd className="break-all text-ink">{v}</dd>
              </div>
            ))}
          </dl>
          <Link href={`/advocate/clients/${client.id}`} className={`${linkButton} mt-4`}>View Client Profile <ArrowForwardIcon size={18} /></Link>
        </div>
      </div>
    </Card>
  );
}

// shortcut: notes are not saved yet (no backend, data-pending shows a notice); keep the text private to the advocate when wiring it up.
function CaseNotes() {
  return (
    <Card icon={<EditNoteIcon size={26} />} title="Notes">
      <div className="px-5 pt-2 pb-5">
        <label htmlFor="case-notes" className="sr-only">Private notes</label>
        <textarea id="case-notes" rows={5} placeholder="Add private notes about this case..." className="w-full resize-y rounded-xl border border-line px-4 py-3 text-[15px] text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-[13px] text-body"><LockIcon size={16} /> Only visible to you</span>
          <button type="button" data-pending="Saving notes" className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
            <SaveIcon size={18} /> Save Note
          </button>
        </div>
      </div>
    </Card>
  );
}

export function CaseClientCard({ client }: { client: Client }) {
  return (
    <Card icon={<PersonIcon size={26} />} title="Client Information">
      <div className="flex items-center gap-5 px-5 pt-2 pb-5">
        <Avatar name={client.name} photo={client.photo} size={104} />
        <div className="min-w-0 space-y-1 text-[14px]">
          <Link href={`/advocate/clients/${client.id}`} className="flex items-center gap-1.5 font-heading text-lg font-bold text-navy hover:text-brand">
            {client.name} <CheckCircleIcon size={20} className="text-[#14894a]" />
          </Link>
          <p className="text-body">Client ID: {client.clientId}</p>
          <p className="flex items-center gap-2 text-ink"><CallIcon size={17} className="text-brand" /> {client.phone}</p>
          <p className="flex items-center gap-2 break-all text-ink"><MailIcon size={17} className="shrink-0 text-brand" /> {client.email}</p>
        </div>
      </div>
    </Card>
  );
}

// shortcut: add update, upload and schedule hearing have no backend yet (data-pending shows a notice); wire them to the cases API.
export function CaseActions({ c }: { c: Case }) {
  const outline = "flex w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-brand px-3 py-2.5 font-heading text-[15px] font-bold whitespace-nowrap text-navy hover:bg-mint";
  return (
    <Card icon={<BoltIcon size={26} />} title="Case Actions">
      {/* One column in the narrow side card, a 2 x 2 grid from 500px and one row from 1000px (container query), so the buttons
          never stretch into long bars. */}
      <div className="@container px-5 pt-2 pb-5">
        <div className="grid grid-cols-1 gap-3 @min-[500px]:grid-cols-2 @min-[1000px]:grid-cols-4">
          <button type="button" data-pending="Case updates" className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-3 py-3 font-heading text-[15px] font-bold whitespace-nowrap text-white hover:bg-brand-deep">
            <SendIcon size={20} className="-rotate-[25deg]" /> Add Case Update
          </button>
          <button type="button" data-pending="Uploads" className={outline}><UploadIcon size={20} className="text-brand" /> Upload Documents</button>
          <button type="button" data-pending="Scheduling hearings" className={outline}><CalendarMonthIcon size={20} className="text-brand" /> Schedule Next Hearing</button>
          <Link href={messageHref(c.clientId)} className={outline}><ChatIcon size={20} className="text-brand" /> Message Client</Link>
        </div>
      </div>
    </Card>
  );
}
