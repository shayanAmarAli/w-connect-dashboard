import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProposalForm } from "@/components/dashboard/proposal-form";
import { BriefDetails, ProposalStatus, QuickTip } from "@/components/dashboard/requests";
import { Card, PageBanner } from "@/components/dashboard/ui";
import { CalendarMonthIcon, CheckCircleIcon } from "@/components/icons";
import { getBriefFeed, getSentProposals } from "@/lib/api/practice";
import { formatDateTime, formatPkr } from "@/lib/format";

export const metadata: Metadata = { title: "Consultation Request — WakeelConnect" };

// Request review (screen 53): one open client brief. The feed has no single-item read, so the brief comes from it; a brief
// that's no longer open (or never was) is a 404. Once a proposal is sent the form gives way to it.
export default async function RequestDetailsPage({ params }: PageProps<"/advocate/requests/[id]">) {
  const { id } = await params;
  const [briefs, proposals] = await Promise.all([getBriefFeed(), getSentProposals()]);
  const brief = briefs.find((b) => b.id === id);
  if (!brief) notFound();
  const sent = proposals.find((p) => p.problemId === id);

  return (
    <>
      <PageBanner
        crumb="Request Details"
        parents={[{ label: "Consultation Requests", href: "/advocate/requests" }]}
        icon={<CalendarMonthIcon size={38} />}
        title="Client Request"
        subtitle="A client is looking for an advocate. Review the request and send your proposal."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_440px]">
        <div className="flex min-w-0 flex-col gap-5">
          <BriefDetails brief={brief} />
        </div>
        <div className="flex flex-col gap-5">
          {sent ? (
            <Card icon={<CheckCircleIcon size={26} />} title="Your Proposal">
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 px-5 pt-2 pb-5 text-[15px] text-ink">
                <dt className="font-semibold">Fee:</dt>
                <dd>{formatPkr(sent.feePkr)}</dd>
                <dt className="font-semibold">Sent:</dt>
                <dd>{formatDateTime(sent.sentAt)}</dd>
                <dt className="font-semibold">Status:</dt>
                <dd><ProposalStatus status={sent.status} /></dd>
              </dl>
            </Card>
          ) : brief.alreadyProposed ? (
            <p className="rounded-2xl border border-line bg-white p-5 text-sm text-body shadow-soft">You already sent a proposal for this request.</p>
          ) : (
            <ProposalForm problemId={brief.id} />
          )}
          <QuickTip />
        </div>
      </div>
    </>
  );
}
