import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AssignedAdvocate, BriefActions, BriefCaseDetails, BriefHeader, BriefProgress, Proposals, RelatedDocuments } from "@/components/client/briefs";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { FactCheckIcon } from "@/components/icons";
import { getDocuments, getMatter, getProblems } from "@/lib/api/matters";

export const metadata: Metadata = { title: "Legal Brief Details — WakeelConnect" };

// Legal Brief Details (screen 14), with the advocates' proposals. The API has no single-brief read, so the brief comes
// from the client's list; one that isn't theirs is a 404. Once a proposal is accepted, its matter's files show here.
export default async function BriefDetailsPage({ params }: PageProps<"/client/briefs/[id]">) {
  const [{ id }, problems] = await Promise.all([params, getProblems()]);
  const p = problems.find((x) => x.id === id);
  if (!p) notFound();
  const chosen = p.proposals.find((x) => x.status === "accepted");
  const matter = chosen?.matterId ? (await getMatter(chosen.matterId))?.matter : undefined;
  // The files are a side card: if they fail, the brief still shows and the card says so.
  const docs = matter ? await getDocuments(matter.id).catch(() => null) : [];

  return (
    <>
      <PageBanner
        crumb={p.title}
        parents={[{ label: "My Legal Briefs", href: "/client/briefs" }]}
        icon={<FactCheckIcon size={38} />}
        title="Legal Brief Details"
        subtitle="Track the progress of your legal request."
      />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <BriefHeader p={p} />
            <BriefProgress p={p} />
            <BriefCaseDetails p={p} />
            <Proposals p={p} />
          </div>
          <div className="flex flex-col gap-5">
            {chosen && <AssignedAdvocate x={chosen} />}
            <RelatedDocuments matterId={matter?.id} docs={docs} />
            <NeedHelpCard />
          </div>
        </div>
        <BriefActions matter={matter ? { id: matter.id, title: matter.title, status: matter.status, lawyerName: matter.lawyerName } : undefined} />
      </div>
    </>
  );
}
