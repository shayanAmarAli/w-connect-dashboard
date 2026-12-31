"use client";

import Link from "next/link";
import { useState } from "react";
import type { Hearing, MatterDocument, MatterView } from "@/lib/api/matters";
import { formatDate, formatDateTime, formatPkr, formatTime } from "@/lib/format";
import {
  AccountBalanceIcon,
  ArrowForwardIcon,
  BalanceIcon,
  BarChartIcon,
  BoltIcon,
  CalendarMonthIcon,
  ChatIcon,
  CheckCircleIcon,
  DeleteIcon,
  DescriptionIcon,
  DownloadIcon,
  EditNoteIcon,
  FlagIcon,
  HourglassTopIcon,
  LocationOnIcon,
  LockIcon,
  PaidIcon,
  PersonIcon,
  SaveIcon,
  ScheduleIcon,
  SearchIcon,
  SendIcon,
  ShieldIcon,
  TaskAltIcon,
  UploadIcon,
  VisibilityIcon,
} from "../icons";
import { PersonPhoto } from "../person-photo";
import { addHearing, requestClosure } from "./matter-actions";
import { DOC_TYPE_LABEL, MatterStatusChip, OpenFileButton, UploadDocumentForm, fileKind } from "./matter-ui";
import type { CaseStatus } from "./sample-data";
import { Card, Chip, DocIcon } from "./ui";

// My Cases (screen 33) and Case Details (34), from the advocate's matters (GET /matters/assigned, /matters/{id}). Tabs,
// search and the selected-case preview work in the browser; uploads, hearings and closing a case go to the API. A matter
// carries no summary, court or case type, so the screens show what it does carry: fee and payment, hearings, activity.

const CASE_TONE = { "In Progress": "blue", Pending: "amber", "On Hold": "orange", Resolved: "green" } as const;

// Still used by the sample client screens (clients.tsx).
export function CaseStatusChip({ status }: { status: CaseStatus }) {
  return <Chip tone={CASE_TONE[status]}>{status}</Chip>;
}

/** The short reference shown as a case ID: the start of the matter's id. */
export const caseRef = (id: string) => `#${id.slice(0, 8).toUpperCase()}`;

const lastUpdate = (m: MatterView) => m.lastActivityAt ?? m.openedAt;

const TABS = [
  { key: "all", label: "All Cases", icon: <BalanceIcon size={20} />, match: () => true },
  { key: "active", label: "Active", icon: <span aria-hidden className="size-2.5 rounded-full bg-[#14894a] ring-4 ring-[#d4eedd]" />, match: (m: MatterView) => m.status === "active" },
  { key: "awaiting", label: "Awaiting Client", icon: <HourglassTopIcon size={20} className="text-[#f08a00]" />, match: (m: MatterView) => m.status === "closure_requested" },
  { key: "completed", label: "Completed", icon: <CheckCircleIcon size={20} className="text-[#14894a]" />, match: (m: MatterView) => m.status === "completed" || m.status === "closed" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const th = "px-3 py-3 text-left font-heading text-[15px] font-bold whitespace-nowrap text-navy";
const td = "px-3 py-3 align-middle";
const iconLink = "flex size-9 items-center justify-center rounded-full bg-mint text-brand hover:bg-mint-strong";

// Case table with status tabs and search, plus the preview of the selected row underneath (as in the mockup).
// shortcut: no pagination; the API returns every matter at once. Add paging when advocates carry hundreds of cases.
export function CaseBrowser({ matters }: { matters: MatterView[] }) {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(matters[0]?.id);

  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const q = query.trim().toLowerCase();
  const rows = matters.filter(current.match).filter((m) => !q || [m.title, caseRef(m.id), m.clientName].some((s) => s.toLowerCase().includes(q)));
  const selected = matters.find((m) => m.id === selectedId) ?? matters[0];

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
                  {t.label} ({matters.filter(t.match).length})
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
          <p className="px-5 py-10 text-center text-sm text-muted">
            {matters.length === 0 ? "No cases yet. A case opens when a client accepts one of your proposals." : `No cases match${q ? ` "${query.trim()}"` : ""}.`}
          </p>
        ) : (
          <div className="overflow-x-auto px-2">
            <table className="w-full min-w-[720px] text-[14px]">
              <thead className="border-b border-line bg-[#f4faf6]">
                <tr>
                  {["#", "Case Title", "Client", "Status", "Last Update", "Actions"].map((h) => <th key={h} className={th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((m, i) => {
                  const isSelected = m.id === selected?.id;
                  return (
                    <tr key={m.id} className={`border-b border-line/70 last:border-0 ${isSelected ? "bg-mint/60" : ""}`}>
                      <td className={`${td} font-semibold text-navy`}>{i + 1}</td>
                      <td className={td}>
                        <button type="button" aria-pressed={isSelected} onClick={() => setSelectedId(m.id)} className="text-left hover:text-brand" title="Show in the case preview">
                          <span className="block font-heading text-[15px] font-bold text-navy">{m.title}</span>
                          <span className="block text-[13px] text-body">{caseRef(m.id)}</span>
                        </button>
                      </td>
                      <td className={td}>
                        <span className="flex items-center gap-2.5 whitespace-nowrap">
                          <PersonPhoto name={m.clientName} px={40} className="size-10 rounded-full" />
                          {m.clientName}
                        </span>
                      </td>
                      <td className={td}><MatterStatusChip status={m.status} /></td>
                      <td className={`${td} whitespace-nowrap`}>{formatDate(lastUpdate(m))}<br />{formatTime(lastUpdate(m))}</td>
                      <td className={td}>
                        <span className="flex gap-2">
                          <Link href={`/advocate/cases/${m.id}`} aria-label={`View ${m.title}`} className={iconLink}><VisibilityIcon size={20} /></Link>
                          <Link href={`/advocate/messages?matter=${m.id}`} aria-label={`Messages for ${m.title}`} className={iconLink}><ChatIcon size={20} /></Link>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="border-t border-line px-5 py-3 text-sm text-ink">Showing {rows.length} of {matters.length} cases</p>
      </section>
      {selected && <SelectedCase m={selected} />}
    </>
  );
}

function SelectedCase({ m }: { m: MatterView }) {
  const href = `/advocate/cases/${m.id}`;
  return (
    <Card icon={<BalanceIcon size={26} />} title="Case Details (Selected Case)">
      <div aria-live="polite" className="flex flex-wrap items-center gap-5 px-5 pt-2 pb-5">
        <span aria-hidden className="flex size-24 shrink-0 items-center justify-center rounded-full bg-mint-strong text-gold">
          <BalanceIcon size={52} />
        </span>
        <div className="min-w-[200px] flex-1">
          <p className="font-heading text-[15px] font-bold text-navy">
            {m.title} <span className="ml-1 font-sans font-normal text-body">{caseRef(m.id)}</span>
          </p>
          <p className="mt-1 text-sm text-ink">
            Opened {formatDate(m.openedAt)}
            {m.feePkr != null && <> • Fee {formatPkr(m.feePkr)}</>}
          </p>
          <Link href={href} className="mt-1.5 inline-flex items-center gap-1 font-heading text-sm font-bold text-brand hover:underline">
            Read More <ArrowForwardIcon size={16} />
          </Link>
        </div>
        <dl className="flex flex-col gap-3 text-sm sm:border-l sm:border-line sm:pl-5">
          <div className="flex items-start gap-2.5">
            <PersonIcon size={22} className="text-brand" />
            <div><dt className="text-body">Client</dt><dd className="font-medium text-navy">{m.clientName}</dd></div>
          </div>
          <div className="flex items-start gap-2.5">
            <CalendarMonthIcon size={22} className="text-brand" />
            <div><dt className="text-body">Next Hearing</dt><dd className="font-medium text-navy">{m.nextHearingAt ? formatDate(m.nextHearingAt) : "Not scheduled"}</dd></div>
          </div>
        </dl>
        <Link href={href} className="inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 font-heading text-sm font-bold whitespace-nowrap text-white hover:bg-brand-deep">
          View Full Details <ArrowForwardIcon size={18} />
        </Link>
      </div>
    </Card>
  );
}

export function CaseOverviewStats({ matters }: { matters: MatterView[] }) {
  const tiles = [
    { label: "Total Cases", value: matters.length, icon: <BalanceIcon size={30} className="text-brand" />, bg: "bg-[#f4faf6]" },
    { label: "Active", value: matters.filter((m) => m.status === "active").length, icon: <ShieldIcon size={30} className="text-[#14894a]" />, bg: "bg-[#f4faf6]" },
    { label: "Completed", value: matters.filter((m) => m.status === "completed" || m.status === "closed").length, icon: <FlagIcon size={30} className="text-[#6d3fd1]" />, bg: "bg-[#f3eeff]" },
    { label: "Awaiting Client", value: matters.filter((m) => m.status === "closure_requested").length, icon: <HourglassTopIcon size={30} className="text-[#f08a00]" />, bg: "bg-[#fff6e6]" },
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
  { key: "hearings", label: "Hearings", icon: <ScheduleIcon size={20} /> },
  { key: "client", label: "Client Details", icon: <PersonIcon size={20} /> },
  { key: "notes", label: "Notes", icon: <EditNoteIcon size={20} /> },
] as const;

type DetailTab = (typeof DETAIL_TABS)[number]["key"];

const linkButton = "inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline";

const PAYMENT_LABEL = { pending: "Payment pending", held: "Held in escrow", released: "Released to you", refunded: "Refunded", failed: "Payment failed" } as const;

export function CaseDetails({ m, docs, hearings }: { m: MatterView; docs: MatterDocument[]; hearings: Hearing[] }) {
  const [tab, setTab] = useState<DetailTab>("overview");
  const updated = formatDateTime(lastUpdate(m));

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
              <span className="@min-[560px]:hidden"><MatterStatusChip status={m.status} /></span>
            </p>
            <p className="font-heading text-2xl font-extrabold text-navy">{caseRef(m.id)}</p>
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-heading text-xl font-bold text-navy">{m.title}</h2>
            <p className="mt-0.5 text-[15px] text-ink">Client: {m.clientName} · Opened {formatDate(m.openedAt)}</p>
          </div>
          <div className="hidden shrink-0 flex-col items-end gap-1.5 @min-[560px]:flex">
            <MatterStatusChip status={m.status} />
            <p className="hidden text-[13px] text-body @min-[760px]:block">Updated: {updated}</p>
          </div>
        </div>
        <p className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-[13px] text-body @min-[760px]:hidden">
          <ScheduleIcon size={18} className="shrink-0 text-brand" /> Last Updated: {updated}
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
              {m.status === "closure_requested" && (
                <p className="mb-4 flex items-center gap-3 rounded-xl bg-[#fff6e6] px-4 py-3 text-sm text-ink">
                  <HourglassTopIcon size={22} className="shrink-0 text-[#f08a00]" /> You asked {m.clientName} to confirm the work is done. The fee is released once they confirm.
                </p>
              )}
              <dl className="grid gap-4 sm:grid-cols-3 sm:divide-x sm:divide-line">
                {[
                  { label: "Next Hearing", value: m.nextHearingAt ? formatDateTime(m.nextHearingAt) : "Not scheduled", sub: m.nextHearingVenue, icon: <CalendarMonthIcon size={28} /> },
                  { label: "Fee", value: m.feePkr != null ? formatPkr(m.feePkr) : "—", sub: m.paymentStatus ? PAYMENT_LABEL[m.paymentStatus] : undefined, icon: <PaidIcon size={28} /> },
                  { label: "Opened", value: formatDate(m.openedAt), icon: <AccountBalanceIcon size={28} /> },
                ].map((f) => (
                  <div key={f.label} className="flex items-start gap-3 sm:justify-center sm:px-3">
                    <span className="text-brand">{f.icon}</span>
                    <div>
                      <dt className="font-heading font-bold text-navy">{f.label}</dt>
                      <dd className="text-[15px] text-ink">{f.value}</dd>
                      {f.sub && <dd className="text-[13px] text-body">{f.sub}</dd>}
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </Card>
          <HearingList hearings={hearings.slice(0, 3)} action={<button type="button" onClick={() => setTab("hearings")} className={linkButton}>View All Hearings <ArrowForwardIcon size={18} /></button>} />
          {/* View All sits in the header from sm; on phones it is a full-width footer row instead. */}
          <Card icon={<DescriptionIcon size={26} />} title="Related Documents" action={<button type="button" onClick={() => setTab("documents")} className={`${linkButton} max-sm:hidden`}>View All <ArrowForwardIcon size={18} /></button>}>
            <DocumentRows matterId={m.id} docs={docs.slice(0, 2)} />
            <button type="button" onClick={() => setTab("documents")} className="flex w-full items-center justify-between border-t border-line px-5 py-4 font-heading text-sm font-bold text-brand hover:underline sm:hidden">
              View All <ArrowForwardIcon size={18} />
            </button>
          </Card>
        </>
      )}
      {tab === "documents" && (
        <Card icon={<DescriptionIcon size={26} />} title="Documents">
          <DocumentRows matterId={m.id} docs={docs} />
          <div className="border-t border-line px-5 py-4">
            <h3 className="mb-3 font-heading font-bold text-navy">Upload a document</h3>
            <UploadDocumentForm matters={[{ id: m.id, title: m.title }]} />
          </div>
        </Card>
      )}
      {tab === "hearings" && (
        <>
          <HearingList hearings={hearings} />
          <Card icon={<CalendarMonthIcon size={26} />} title="Schedule a Hearing">
            <div className="px-5 pt-1 pb-5"><HearingForm matterId={m.id} /></div>
          </Card>
        </>
      )}
      {tab === "client" && <ClientDetailsPanel m={m} />}
      {tab === "notes" && <CaseNotes />}
    </>
  );
}

const HEARING_TONE = { scheduled: "blue", held: "green", adjourned: "amber", cancelled: "red" } as const;

function HearingList({ hearings, action }: { hearings: Hearing[]; action?: React.ReactNode }) {
  return (
    <Card icon={<ScheduleIcon size={26} />} title="Hearings" action={hearings.length ? action : undefined}>
      {hearings.length === 0 ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">No hearings scheduled for this case yet.</p>
      ) : (
        <ol className="px-5 pb-2">
          {hearings.map((h) => (
            <li key={h.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line py-3 text-[14px] last:border-0">
              <span className="flex w-[220px] items-center gap-3 text-ink">
                <CalendarMonthIcon size={22} className="text-brand" />
                {formatDateTime(h.scheduledAt)}
              </span>
              <span className="min-w-0 flex-1 text-ink">
                <span className="block font-semibold text-navy">{h.title}</span>
                <span className="flex items-center gap-1 text-[13px] text-body"><LocationOnIcon size={16} /> {h.venue}</span>
              </span>
              <Chip tone={HEARING_TONE[h.status] ?? "blue"}>{h.status[0].toUpperCase() + h.status.slice(1)}</Chip>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

const field = "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

function HearingForm({ matterId, onDone }: { matterId: string; onDone?: () => void }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setPending(true);
    setMessage(null);
    const res = await addHearing(matterId, { title: String(data.get("title") ?? ""), scheduledAt: String(data.get("scheduledAt") ?? ""), venue: String(data.get("venue") ?? "") }).catch(() => ({ error: "Couldn't reach the server. Check your connection and try again." }));
    setPending(false);
    if ("error" in res) return setMessage({ ok: false, text: res.error });
    form.reset();
    setMessage({ ok: true, text: "Hearing scheduled." });
    onDone?.();
  }
  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1 text-sm font-semibold text-ink sm:col-span-2">
        Title
        <input name="title" required maxLength={200} placeholder="e.g. First hearing" className={field} />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold text-ink">
        Date and time (PKT)
        <input name="scheduledAt" type="datetime-local" required className={field} />
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold text-ink">
        Court or venue
        <input name="venue" required maxLength={200} placeholder="e.g. Civil Court, Lahore" className={field} />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
          <CalendarMonthIcon size={18} /> {pending ? "Scheduling…" : "Schedule Hearing"}
        </button>
        {message && <p role={message.ok ? "status" : "alert"} className={`text-sm font-medium ${message.ok ? "text-[#14894a]" : "text-[#c62828]"}`}>{message.text}</p>}
      </div>
    </form>
  );
}

// shortcut: the API has no delete for matter files, so Delete keeps data-pending; wire it (with a confirm step) when it does.
function DocumentRows({ matterId, docs }: { matterId: string; docs: MatterDocument[] }) {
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
            <DocIcon kind={fileKind(d.name)} size={34} />
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-medium text-navy">{d.name}</span>
              <span className="block text-[13px] text-body">{DOC_TYPE_LABEL[d.docType] ?? d.docType} • {d.uploadedBy} • {formatDate(d.uploadedAt)}</span>
            </span>
          </span>
          <span className="flex flex-wrap gap-1.5 @min-[300px]:gap-2">
            <Link href={`/advocate/documents/${d.id}?matter=${matterId}`} className={outline}><VisibilityIcon size={18} className="text-brand" /> Preview</Link>
            <OpenFileButton matterId={matterId} documentId={d.id} className={outline}><DownloadIcon size={18} className="text-brand" /> Download</OpenFileButton>
            <button type="button" data-pending="Deleting files" title="Delete" className={deleteButton}><DeleteIcon size={18} className="text-[#d93636]" /> <span className={label}>Delete</span></button>
          </span>
        </li>
      ))}
    </ul>
  );
}

// shortcut: a matter carries only the client's name; phone, email and city stay private until the API shares them.
function ClientDetailsPanel({ m }: { m: MatterView }) {
  return (
    <Card icon={<PersonIcon size={26} />} title="Client Details">
      <div className="flex flex-wrap items-start gap-5 px-5 pt-2 pb-5">
        <PersonPhoto name={m.clientName} px={96} className="size-24 rounded-full" />
        <div className="min-w-[220px] flex-1">
          <p className="font-heading text-lg font-bold text-navy">{m.clientName}</p>
          <p className="mt-1 text-[15px] text-ink">Client on this case since {formatDate(m.openedAt)}.</p>
          <Link href={`/advocate/messages?matter=${m.id}`} className={`${linkButton} mt-4`}>Message {m.clientName} <ArrowForwardIcon size={18} /></Link>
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

export function CaseClientCard({ m }: { m: MatterView }) {
  return (
    <Card icon={<PersonIcon size={26} />} title="Client Information">
      <div className="flex items-center gap-5 px-5 pt-2 pb-5">
        <PersonPhoto name={m.clientName} px={104} className="size-[104px] rounded-full" />
        <div className="min-w-0 space-y-1 text-[14px]">
          <p className="font-heading text-lg font-bold text-navy">{m.clientName}</p>
          <p className="text-body">Case {caseRef(m.id)}</p>
          <Link href={`/advocate/messages?matter=${m.id}`} className={linkButton}><ChatIcon size={17} /> Send a message</Link>
        </div>
      </div>
    </Card>
  );
}

// shortcut: "Add Case Update" has no API (data-pending shows a notice); post updates as messages or hearings meanwhile.
export function CaseActions({ m }: { m: MatterView }) {
  const [open, setOpen] = useState<"upload" | "hearing" | null>(null);
  const [closing, setClosing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const outline = "flex w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-brand px-3 py-2.5 font-heading text-[15px] font-bold whitespace-nowrap text-navy hover:bg-mint";
  const toggle = (panel: "upload" | "hearing") => setOpen(open === panel ? null : panel);

  async function close() {
    if (!window.confirm(`Ask ${m.clientName} to confirm this case is complete? The fee is released to you once they confirm.`)) return;
    setClosing(true);
    setError(null);
    const res = await requestClosure(m.id).catch(() => ({ error: "Couldn't reach the server. Check your connection and try again." }));
    setClosing(false);
    if ("error" in res) setError(res.error);
  }

  return (
    <Card icon={<BoltIcon size={26} />} title="Case Actions">
      {/* One column in the narrow side card, a 2 x 2 grid from 500px and one row from 1000px (container query), so the buttons
          never stretch into long bars. */}
      <div className="@container px-5 pt-2 pb-5">
        <div className="grid grid-cols-1 gap-3 @min-[500px]:grid-cols-2 @min-[1000px]:grid-cols-4">
          <button type="button" data-pending="Case updates" className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-3 py-3 font-heading text-[15px] font-bold whitespace-nowrap text-white hover:bg-brand-deep">
            <SendIcon size={20} className="-rotate-[25deg]" /> Add Case Update
          </button>
          <button type="button" aria-expanded={open === "upload"} onClick={() => toggle("upload")} className={outline}><UploadIcon size={20} className="text-brand" /> Upload Documents</button>
          <button type="button" aria-expanded={open === "hearing"} onClick={() => toggle("hearing")} className={outline}><CalendarMonthIcon size={20} className="text-brand" /> Schedule Next Hearing</button>
          <Link href={`/advocate/messages?matter=${m.id}`} className={outline}><ChatIcon size={20} className="text-brand" /> Message Client</Link>
        </div>
        {open === "upload" && <div className="mt-4 border-t border-line pt-4"><UploadDocumentForm matters={[{ id: m.id, title: m.title }]} /></div>}
        {open === "hearing" && <div className="mt-4 border-t border-line pt-4"><HearingForm matterId={m.id} /></div>}
        <div className="mt-4 border-t border-line pt-4">
          {m.status === "active" ? (
            <button type="button" onClick={close} disabled={closing} className="flex w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#14894a] px-3 py-2.5 font-heading text-[15px] font-bold text-[#14894a] hover:bg-mint disabled:opacity-60">
              <TaskAltIcon size={20} /> {closing ? "Sending…" : "Mark Case Complete"}
            </button>
          ) : (
            <p className="flex items-center gap-2 text-sm text-ink">
              <MatterStatusChip status={m.status} />
              {m.status === "closure_requested" ? `Waiting for ${m.clientName} to confirm.` : "This case is closed."}
            </p>
          )}
          {error && <p role="alert" className="mt-2 text-sm font-medium text-[#c62828]">{error}</p>}
        </div>
      </div>
    </Card>
  );
}
