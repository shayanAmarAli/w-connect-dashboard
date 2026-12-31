import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseActions, CaseClientCard, CaseDetails } from "@/components/dashboard/cases";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { FolderIcon } from "@/components/icons";
import { getDocuments, getHearings, getMatter } from "@/lib/api/matters";

export const metadata: Metadata = { title: "Case Details — WakeelConnect" };

// Case Details (screen 34): case header and tabbed sections, with the client and case actions in the right rail. An
// unknown case, one the user isn't on, or one where they are the client (that one lives on the client dashboard) is a 404.
export default async function CaseDetailsPage({ params }: PageProps<"/advocate/cases/[id]">) {
  const detail = await getMatter((await params).id);
  if (detail?.myRole !== "lawyer") notFound();
  const m = detail.matter;
  const [docs, hearings] = await Promise.all([getDocuments(m.id), getHearings(m.id)]);

  return (
    <>
      <PageBanner
        crumb="Case Details"
        parents={[{ label: "My Cases", href: "/advocate/cases" }]}
        icon={<FolderIcon size={38} />}
        title="Case Details"
        subtitle="View and manage full details of your case."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_380px]">
        <div className="flex min-w-0 flex-col gap-5">
          <CaseDetails m={m} docs={docs} hearings={hearings.toSorted((a, b) => a.scheduledAt.localeCompare(b.scheduledAt))} />
        </div>
        <div className="flex flex-col gap-5">
          <CaseClientCard m={m} />
          <CaseActions m={m} />
          <NeedHelpCard />
        </div>
      </div>
    </>
  );
}
