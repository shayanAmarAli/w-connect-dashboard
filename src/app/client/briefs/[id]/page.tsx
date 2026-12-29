import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AssignedAdvocate, BriefActions, BriefCaseDetails, BriefHeader, BriefProgress, RelatedDocuments } from "@/components/client/briefs";
import { BRIEFS, findBrief } from "@/components/client/client-data";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { FactCheckIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Legal Brief Details — WakeelConnect" };

// Every sample brief gets a prerendered page; other ids are a 404.
export function generateStaticParams() {
  return BRIEFS.map((b) => ({ id: b.id }));
}

// Legal Brief Details (screen 14).
export default async function BriefDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const b = findBrief((await params).id);
  if (!b) notFound();

  return (
    <>
      <PageBanner
        crumb={b.title}
        parents={[{ label: "My Legal Briefs", href: "/client/briefs" }]}
        icon={<FactCheckIcon size={38} />}
        title="Legal Brief Details"
        subtitle="Track the progress of your legal request."
      />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <BriefHeader b={b} />
            <BriefProgress b={b} />
            <BriefCaseDetails b={b} />
          </div>
          <div className="flex flex-col gap-5">
            {b.advocateId && <AssignedAdvocate advocateId={b.advocateId} status={b.status} />}
            <RelatedDocuments b={b} />
            <NeedHelpCard />
          </div>
        </div>
        <BriefActions b={b} />
      </div>
    </>
  );
}
