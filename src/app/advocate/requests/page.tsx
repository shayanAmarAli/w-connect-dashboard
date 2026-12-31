import type { Metadata } from "next";
import { RequestList, SentProposals } from "@/components/dashboard/requests";
import { PageBanner } from "@/components/dashboard/ui";
import { InboxIcon } from "@/components/icons";
import { getBriefFeed, getSentProposals } from "@/lib/api/practice";

export const metadata: Metadata = { title: "Consultation Requests — WakeelConnect" };

// Consultation Requests (no mockup; design-variants B9): open client briefs, newest first, each opening its review page,
// then the proposals already sent.
export default async function RequestsPage() {
  const [briefs, proposals] = await Promise.all([getBriefFeed(), getSentProposals()]);
  return (
    <>
      <PageBanner crumb="Consultation Requests" icon={<InboxIcon size={38} />} title="Consultation Requests" subtitle="Review new client requests and send your proposals." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <RequestList briefs={briefs.toSorted((a, b) => b.postedAt.localeCompare(a.postedAt))} />
        <SentProposals proposals={proposals} />
      </div>
    </>
  );
}
