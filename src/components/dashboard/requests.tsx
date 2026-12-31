import Link from "next/link";
import type { FeedItem, SentProposal } from "@/lib/api/practice";
import { formatDateTime, formatPkr, timeAgo } from "@/lib/format";
import { ArrowForwardIcon, BalanceIcon, CheckCircleIcon, DescriptionIcon, InboxIcon, LightbulbIcon, LocationOnIcon, PaidIcon, ScheduleIcon, SendIcon, VisibilityIcon } from "../icons";
import { instantParts } from "./consultation-status";
import { Card, Chip } from "./ui";

// Consultation Requests (design-variants B9) and the review page (53), from the backend's brief marketplace: clients post a
// legal problem (GET /problems/feed shows the open ones, anonymized) and advocates answer with a fee and a note. A client
// who accepts a proposal opens a matter with that advocate. The proposal form is a client component in proposal-form.tsx.

export function RequestList({ briefs }: { briefs: FeedItem[] }) {
  const open = briefs.filter((b) => !b.alreadyProposed).length;
  return (
    <Card icon={<InboxIcon size={26} />} title={`Open Requests (${open})`}>
      {briefs.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted">No open client requests right now.</p>
      ) : (
        <ul className="px-3 pb-1">
          {briefs.map((b) => {
            const d = instantParts(b.postedAt);
            return (
              <li key={b.id} className="@container flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line px-1 py-3 last:border-0">
                <span className="flex w-[68px] shrink-0 flex-col items-center rounded-xl bg-[#eef7f1] py-2 leading-tight text-navy">
                  <span className="text-sm font-semibold">{d.month}</span>
                  <span className="font-heading text-2xl font-extrabold">{d.day}</span>
                  <span className="text-sm">{d.weekday}</span>
                </span>
                <span className="min-w-[220px] flex-1 space-y-0.5">
                  <span className="block font-heading text-[17px] font-bold text-navy">{b.title}</span>
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px] text-body">
                    <span className="flex items-center gap-1.5"><BalanceIcon size={15} className="text-muted" /> {b.specialization}</span>
                    <span className="flex items-center gap-1.5"><LocationOnIcon size={15} className="text-muted" /> {b.city}</span>
                  </span>
                  <span className="block text-[13px] text-body">Posted {timeAgo(b.postedAt)}</span>
                </span>
                {b.alreadyProposed ? <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Proposal Sent</Chip> : <Chip tone="amber">New</Chip>}
                {/* Full width when the card is too narrow for one row (container query); the label never wraps. */}
                <span className="flex w-full flex-col gap-2 @min-[640px]:w-auto">
                  <Link href={`/advocate/requests/${b.id}`} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 font-heading text-sm font-bold whitespace-nowrap text-white hover:bg-brand-deep">
                    <VisibilityIcon size={18} /> Review Request
                  </Link>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

const PROPOSAL_STATUS: Record<SentProposal["status"], { tone: "amber" | "green" | "red" | "blue"; label: string }> = {
  awaiting_client: { tone: "amber", label: "Awaiting Client" },
  accepted: { tone: "green", label: "Accepted" },
  declined: { tone: "red", label: "Declined" },
  withdrawn: { tone: "blue", label: "Withdrawn" },
};

export function ProposalStatus({ status }: { status: SentProposal["status"] }) {
  const s = PROPOSAL_STATUS[status] ?? { tone: "amber", label: status };
  return <Chip tone={s.tone}>{s.label}</Chip>;
}

export function SentProposals({ proposals }: { proposals: SentProposal[] }) {
  return (
    <Card icon={<SendIcon size={26} />} title={`Sent Proposals (${proposals.length})`}>
      {proposals.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted">You haven&apos;t sent any proposals yet.</p>
      ) : (
        <ul className="px-5 pb-2">
          {proposals.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-line py-3 text-[14px] last:border-0">
              <span className="min-w-[200px] flex-1 font-heading font-bold text-navy">{p.problemTitle}</span>
              <span className="text-ink">{formatPkr(p.feePkr)}</span>
              <span className="w-[170px] text-body">{formatDateTime(p.sentAt)}</span>
              <ProposalStatus status={p.status} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// ——— Request review (53) ———

export function BriefDetails({ brief }: { brief: FeedItem }) {
  const cols = [
    { icon: <BalanceIcon size={24} />, label: "Area of Law", value: brief.specialization },
    { icon: <LocationOnIcon size={24} />, label: "City", value: brief.city },
    { icon: <PaidIcon size={24} />, label: "Client's Budget", value: brief.budget },
  ];
  return (
    <>
      <Card icon={<DescriptionIcon size={26} />} title={brief.title}>
        <div className="px-5 pt-2 pb-5 text-[15px] text-ink">
          <p>{brief.summary}</p>
          <p className="mt-3 flex items-center gap-2 text-sm text-body"><ScheduleIcon size={18} className="text-brand" /> Posted {formatDateTime(brief.postedAt)}</p>
        </div>
      </Card>
      <Card icon={<BalanceIcon size={26} />} title="Request Details">
        <div className="grid grid-cols-1 gap-4 px-5 pt-2 pb-5 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line">
          {cols.map((col) => (
            <div key={col.label} className="flex items-start gap-3 sm:px-4 sm:first:pl-0">
              <span className="mt-0.5 text-brand">{col.icon}</span>
              <div className="text-[15px] text-ink">
                <p className="text-body">{col.label}</p>
                <p className="font-heading font-bold text-navy">{col.value}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </>
  );
}

export function QuickTip() {
  return (
    <section className="flex items-start gap-4 rounded-2xl border border-line bg-linear-to-br from-[#f4faf6] to-[#dff0e6] p-5 shadow-soft">
      <LightbulbIcon size={34} className="shrink-0 text-brand" />
      <div>
        <h2 className="font-heading text-lg font-bold text-navy">Quick Tip</h2>
        <p className="mt-1 text-[15px] text-ink">Explain briefly how you would handle the matter and what your fee covers. The client compares proposals before choosing an advocate.</p>
        <Link href="/advocate/profile" className="mt-3 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand bg-white/70 px-5 py-2 font-heading text-sm font-bold text-brand hover:bg-white">
          Review Your Profile <ArrowForwardIcon size={18} />
        </Link>
      </div>
    </section>
  );
}
