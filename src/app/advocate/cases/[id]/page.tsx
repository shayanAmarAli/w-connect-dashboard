import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseActions, CaseClientCard, CaseDetails } from "@/components/dashboard/cases";
import { CASES, findCase, findClient } from "@/components/dashboard/sample-data";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { FolderIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Case Details — WakeelConnect" };

// Every sample case gets a prerendered page; other ids are a 404.
export function generateStaticParams() {
  return CASES.map((c) => ({ id: c.id }));
}

// Case Details (screen 34): case header and tabbed sections, with the client and case actions in the right rail.
export default async function CaseDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const c = findCase((await params).id);
  if (!c) notFound();
  const client = findClient(c.clientId);
  if (!client) notFound();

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
          <CaseDetails c={c} />
        </div>
        <div className="flex flex-col gap-5">
          <CaseClientCard client={client} />
          <CaseActions c={c} />
          <NeedHelpCard />
        </div>
      </div>
    </>
  );
}
