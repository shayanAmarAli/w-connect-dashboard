"use client";

import Link from "next/link";
import { useState } from "react";
import type { MatterDocument, MatterStatus, ProblemView, ProposalView } from "@/lib/api/matters";
import { formatDate, formatDateTime, formatPkr, formatTime } from "@/lib/format";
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
  InboxIcon,
  ListAltIcon,
  LocationOnIcon,
  MonitorHeartIcon,
  PaidIcon,
  PersonIcon,
  ScheduleIcon,
  SearchIcon,
  SellIcon,
  UploadIcon,
  VerifiedUserIcon,
  WorkIcon,
} from "../icons";
import { acceptProposal, confirmCompletion } from "../dashboard/matter-actions";
import { DOC_TYPE_LABEL, OpenFileButton, UploadDocumentForm, fileKind } from "../dashboard/matter-ui";
import { Card, Chip, DocIcon } from "../dashboard/ui";
import { PersonPhoto } from "../person-photo";
import { SITE } from "../site-url";
import { reach } from "../reach";
import type { BriefStatus } from "./client-data";

// My Legal Briefs (screen 13) and Legal Brief Details (14), from the client's posted problems (GET /problems/me) and the
// advocates' proposals on them. Accepting a proposal charges its fee into escrow and opens the matter (its messages and
// files). New briefs are posted on the website.

// Still used by the sample client home (home.tsx).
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

const waiting = (p: ProblemView) => p.proposals.filter((x) => x.status === "awaiting_client").length;
const accepted = (p: ProblemView) => p.proposals.find((x) => x.status === "accepted");

export function ProblemStatusChip({ p }: { p: ProblemView }) {
  if (p.status === "proposal_accepted") return <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Advocate Assigned</Chip>;
  if (p.status === "closed") return <Chip tone="red" icon={<CancelIcon size={16} />}>Closed</Chip>;
  return waiting(p) ? <Chip tone="blue" icon={<InboxIcon size={16} />}>Proposals Received</Chip> : <Chip tone="amber" icon={<ScheduleIcon size={16} />}>Awaiting Proposals</Chip>;
}

function statusNote(p: ProblemView) {
  const a = accepted(p);
  if (a) return `With ${a.lawyerName}`;
  if (p.status === "closed") return "No longer open";
  const n = waiting(p);
  return n ? `${n} proposal${n === 1 ? "" : "s"} to review` : "Advocates are reviewing it";
}

function CategoryIcon({ specialization, size }: { specialization: string; size: number }) {
  const s = specialization.toLowerCase();
  const Icon = s.includes("property") ? HomeIcon : s.includes("family") ? GroupsIcon : s.includes("tax") || s.includes("corporate") ? WorkIcon : BalanceIcon;
  return <Icon size={size} />;
}

const TABS = [
  { key: "all", label: "All Briefs", icon: <ListAltIcon size={20} />, match: () => true },
  { key: "open", label: "Open", icon: <ScheduleIcon size={20} />, match: (p: ProblemView) => p.status === "open" },
  { key: "assigned", label: "Assigned", icon: <CheckCircleIcon size={20} className="text-[#14894a]" />, match: (p: ProblemView) => p.status === "proposal_accepted" },
  { key: "closed", label: "Closed", icon: <CloseIcon size={20} className="text-[#d93636]" />, match: (p: ProblemView) => p.status === "closed" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const outlinePill = "inline-flex items-center justify-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-mint";

export function BriefList({ problems }: { problems: ProblemView[] }) {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const q = query.trim().toLowerCase();
  const rows = problems.filter(current.match).filter((p) => !q || [p.title, p.description, p.specialization, p.city].some((s) => s.toLowerCase().includes(q)));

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
                {t.label} ({problems.filter(t.match).length})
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
        <p className="px-5 py-10 text-center text-sm text-muted">
          {problems.length === 0 ? (
            <>
              You haven&apos;t posted a legal brief yet. <a href={`${SITE}/post-a-brief`} className="font-semibold text-brand hover:underline">Post your first brief</a>
            </>
          ) : (
            `No briefs match${q ? ` "${query.trim()}"` : ""}.`
          )}
        </p>
      ) : (
        <ul className="px-3 pb-1">
          {rows.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line px-1 py-4 last:border-0">
              <span aria-hidden className="flex size-16 shrink-0 items-center justify-center rounded-full bg-mint-strong text-brand">
                <CategoryIcon specialization={p.specialization} size={32} />
              </span>
              <span className="min-w-[200px] flex-1 space-y-0.5">
                <span className="block font-heading text-[17px] font-bold text-navy">{p.title}</span>
                <span className="line-clamp-2 block text-[14px] text-body">{p.description}</span>
                <span className="flex items-center gap-1.5 text-[13px] text-ink">
                  <CalendarMonthIcon size={16} className="text-brand" /> {formatDateTime(p.postedAt)}
                </span>
              </span>
              <span className="flex w-[190px] flex-col items-start gap-1">
                <ProblemStatusChip p={p} />
                <span className="text-[13px] text-body">{statusNote(p)}</span>
              </span>
              <Link href={`/client/briefs/${p.id}`} className={outlinePill}>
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

export function BriefHeader({ p }: { p: ProblemView }) {
  const tiles = [
    { label: "Submitted On", value: formatDate(p.postedAt), sub: formatTime(p.postedAt), icon: <CalendarMonthIcon size={24} /> },
    { label: "Proposals", value: String(p.proposals.length), sub: statusNote(p), icon: <InboxIcon size={24} /> },
    { label: "Case Type", value: p.specialization, sub: p.city, icon: <SellIcon size={24} /> },
  ];
  return (
    <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-start gap-4">
        <span aria-hidden className="text-brand"><CategoryIcon specialization={p.specialization} size={40} /></span>
        <div className="min-w-[200px] flex-1">
          <h2 className="font-heading text-xl font-bold text-navy sm:text-2xl">{p.title}</h2>
          <p className="mt-0.5 flex items-center gap-1 text-[15px] text-ink"><LocationOnIcon size={18} className="text-brand" /> {p.city}</p>
        </div>
        <ProblemStatusChip p={p} />
      </div>
      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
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

// Steps from what the API records: posted, the first proposal, the accepted one. The last finished step is the current one.
export function BriefProgress({ p }: { p: ProblemView }) {
  const first = p.proposals.map((x) => x.sentAt).sort()[0];
  const a = accepted(p);
  const steps =
    p.status === "closed" && !a
      ? [{ label: "Request Submitted", at: formatDateTime(p.postedAt), done: true }, { label: "Closed", done: true }]
      : [
          { label: "Request Submitted", at: formatDateTime(p.postedAt), done: true },
          { label: "Proposals Received", at: first ? formatDateTime(first) : undefined, done: !!first },
          { label: "Advocate Assigned", at: a ? a.lawyerName : undefined, done: !!a },
        ];
  return (
    <Card icon={<MonitorHeartIcon size={26} />} title="Progress Timeline">
      <ol className="flex px-3 pt-4 pb-5">
        {steps.map((s, i) => {
          const next = steps[i + 1];
          const closed = s.label === "Closed";
          const current = s.done && (next === undefined || !next.done) && !closed;
          return (
            <li key={s.label} aria-current={current ? "step" : undefined} className="relative flex flex-1 flex-col items-center text-center">
              {i > 0 && <span aria-hidden className={`absolute top-4 right-1/2 h-[3px] w-full ${s.done ? "bg-brand" : "bg-line"}`} />}
              <span
                className={`relative flex size-8 items-center justify-center rounded-full ${
                  closed ? "bg-[#d93636] text-white" : current ? "bg-brand text-white ring-4 ring-mint" : s.done ? "bg-[#14894a] text-white" : "bg-[#dde3e0] text-white"
                }`}
              >
                {closed ? <CloseIcon size={18} /> : current ? <BalanceIcon size={17} /> : s.done ? <CheckIcon size={20} /> : null}
              </span>
              <span className={`mt-2 font-heading text-[14px] text-navy sm:text-[15px] ${current ? "font-extrabold" : "font-bold"}`}>{s.label}</span>
              <span className="mt-0.5 max-w-[150px] text-[12px] leading-snug text-body sm:text-[13px]">{s.at ?? (s.done ? "" : "Pending")}</span>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

export function BriefCaseDetails({ p }: { p: ProblemView }) {
  return (
    <Card icon={<DescriptionIcon size={26} />} title="Case Details">
      <div className="px-5 pt-1 pb-5 text-[15px] whitespace-pre-line text-ink">{p.description}</div>
    </Card>
  );
}

const PROPOSAL_TONE = { awaiting_client: "blue", accepted: "green", declined: "red", withdrawn: "orange" } as const;
const PROPOSAL_LABEL = { awaiting_client: "Awaiting You", accepted: "Accepted", declined: "Declined", withdrawn: "Withdrawn" } as const;

/** Advocates' proposals on the brief; while it is open, each waiting one can be accepted (pays the fee into escrow). */
export function Proposals({ p }: { p: ProblemView }) {
  return (
    <Card icon={<InboxIcon size={26} />} title={`Proposals (${p.proposals.length})`}>
      {p.proposals.length === 0 ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">No proposals yet. You will be notified when an advocate sends one.</p>
      ) : (
        <ul className="px-5 pb-2">
          {p.proposals.map((x) => (
            <ProposalRow key={x.id} x={x} canAccept={p.status === "open" && x.status === "awaiting_client"} />
          ))}
        </ul>
      )}
    </Card>
  );
}

function ProposalRow({ x, canAccept }: { x: ProposalView; canAccept: boolean }) {
  const [choosing, setChoosing] = useState(false);
  const [method, setMethod] = useState<"jazzcash" | "easypaisa">("jazzcash");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function accept() {
    setPending(true);
    setError(null);
    const res = await acceptProposal(x.id, method).catch(() => ({ error: "Couldn't reach the server. Check your connection and try again." }));
    setPending(false);
    if ("error" in res) setError(res.error);
  }

  return (
    <li className="border-b border-line py-4 last:border-0">
      <div className="flex flex-wrap items-start gap-4">
        <PersonPhoto name={x.lawyerName} px={56} className="size-14 rounded-full" />
        <div className="min-w-[200px] flex-1">
          <p className="flex flex-wrap items-center gap-2 font-heading text-[16px] font-bold text-navy">
            {x.lawyerName} <Chip tone={PROPOSAL_TONE[x.status] ?? "blue"}>{PROPOSAL_LABEL[x.status] ?? x.status}</Chip>
          </p>
          <p className="mt-1 text-[15px] whitespace-pre-line text-ink">{x.note}</p>
          <p className="mt-1 text-[13px] text-body">Sent {formatDateTime(x.sentAt)}</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <p className="flex items-center gap-1.5 font-heading text-lg font-extrabold text-navy"><PaidIcon size={22} className="text-brand" /> {formatPkr(x.feePkr)}</p>
          {x.status === "accepted" && x.matterId && (
            <Link href={`/client/messages?matter=${x.matterId}`} className={outlinePill}><ChatIcon size={18} /> Message</Link>
          )}
          {canAccept && !choosing && (
            <button type="button" onClick={() => setChoosing(true)} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep">
              <CheckCircleIcon size={18} /> Accept Proposal
            </button>
          )}
        </div>
      </div>
      {canAccept && choosing && (
        <div className="mt-3 rounded-xl bg-mint px-4 py-3">
          <fieldset>
            <legend className="text-sm font-semibold text-ink">Pay {formatPkr(x.feePkr)} into escrow with</legend>
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-ink">
              {(["jazzcash", "easypaisa"] as const).map((m) => (
                <label key={m} className="flex items-center gap-2">
                  <input type="radio" name={`method-${x.id}`} value={m} checked={method === m} onChange={() => setMethod(m)} className="accent-brand" />
                  {m === "jazzcash" ? "JazzCash" : "Easypaisa"}
                </label>
              ))}
            </div>
          </fieldset>
          <p className="mt-2 text-[13px] text-body">The fee is held safely and released to {x.lawyerName} only when you confirm the work is done. Other proposals on this brief will be declined.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={accept} disabled={pending} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
              {pending ? "Accepting…" : `Accept & Pay ${formatPkr(x.feePkr)}`}
            </button>
            <button type="button" onClick={() => setChoosing(false)} disabled={pending} className={outlinePill}>Cancel</button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-sm font-medium text-[#c62828]">{error}</p>}
    </li>
  );
}

export function AssignedAdvocate({ x }: { x: ProposalView }) {
  return (
    <Card icon={<PersonIcon size={26} />} title="Assigned Advocate">
      <div className="px-5 pt-2 pb-5">
        <div className="flex flex-wrap items-center gap-4">
          <PersonPhoto name={x.lawyerName} px={96} className="size-24 rounded-full" />
          <div className="min-w-0">
            <p className="font-heading text-xl font-bold text-navy">{x.lawyerName}</p>
            <p className="text-[15px] text-ink">Agreed fee: {formatPkr(x.feePkr)}</p>
            {x.lawyerId && (
              <a href={`${SITE}/lawyers/${x.lawyerId}`} className={`${outlinePill} mt-2`}>
                View Profile <ArrowForwardIcon size={18} />
              </a>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

/** The files on the brief's matter, once an advocate is assigned (before that, a brief has no files). */
export function RelatedDocuments({ matterId, docs }: { matterId?: string; docs: MatterDocument[] | null }) {
  return (
    <Card icon={<AttachFileIcon size={26} />} title="Related Documents">
      {docs === null ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">The case files couldn&apos;t be loaded. Refresh the page to try again.</p>
      ) : docs.length === 0 || !matterId ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">{matterId ? "No documents shared on this case yet." : "Documents can be shared once an advocate is assigned."}</p>
      ) : (
        <ul className="px-5 pb-2">
          {docs.map((d) => (
            <li key={d.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
              <DocIcon kind={fileKind(d.name)} size={28} />
              <span className="min-w-0 flex-1">
                <Link href={`/client/documents/${d.id}?matter=${matterId}`} className="block truncate text-[15px] text-navy hover:text-brand hover:underline">{d.name}</Link>
                <span className="block text-[13px] text-body">{DOC_TYPE_LABEL[d.docType] ?? d.docType} • {formatDate(d.uploadedAt)}</span>
              </span>
              <OpenFileButton matterId={matterId} documentId={d.id} aria-label={`Download ${d.name}`} className="flex size-9 shrink-0 items-center justify-center rounded-full text-brand hover:bg-mint">
                <DownloadIcon size={20} />
              </OpenFileButton>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// While the advocate's request to close the case is pending, the client confirms the work is done here, which releases
// the fee to the advocate.
export function BriefActions({ matter }: { matter?: { id: string; title: string; status: MatterStatus; lawyerName: string } }) {
  const [uploading, setUploading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    if (!matter || !window.confirm(`Confirm that ${matter.lawyerName} has completed the work? The fee held in escrow is released to them.`)) return;
    setConfirming(true);
    setError(null);
    const res = await reach(confirmCompletion(matter.id));
    setConfirming(false);
    if ("error" in res) setError(res.error);
  }

  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-soft">
      {matter?.status === "closure_requested" && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-[#fff6e6] px-4 py-3">
          <p className="min-w-[200px] flex-1 text-sm text-ink">{matter.lawyerName} has marked this case as complete. Confirm once you are satisfied, and the fee is released to them.</p>
          <button type="button" onClick={confirm} disabled={confirming} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
            <CheckCircleIcon size={18} /> {confirming ? "Confirming…" : "Confirm Work Completed"}
          </button>
          {error && <p role="alert" className="basis-full text-sm font-medium text-[#c62828]">{error}</p>}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/client/briefs" className={`${outlinePill} py-2`}>
          <ArrowBackIcon size={18} /> Back to My Briefs
        </Link>
        {matter && (
          <span className="flex flex-wrap gap-3">
            <Link href={`/client/messages?matter=${matter.id}`} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep">
              <ChatIcon size={18} /> Send Message
            </Link>
            {(matter.status === "active" || matter.status === "closure_requested") && (
              <button type="button" aria-expanded={uploading} onClick={() => setUploading(!uploading)} className={`${outlinePill} py-2`}>
                <UploadIcon size={18} /> Upload Document
              </button>
            )}
          </span>
        )}
      </div>
      {matter && uploading && <div className="mt-4 border-t border-line pt-4"><UploadDocumentForm matters={[matter]} /></div>}
    </section>
  );
}
