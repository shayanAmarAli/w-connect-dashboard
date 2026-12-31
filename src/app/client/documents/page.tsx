import type { Metadata } from "next";
import { DocumentsTable, UploadDocument } from "@/components/client/documents";
import { PartialNotice } from "@/components/dashboard/page-states";
import { NeedHelpCard, PageBanner, TipsCard } from "@/components/dashboard/ui";
import { FolderIcon } from "@/components/icons";
import { getAllDocuments } from "@/lib/api/matters";

export const metadata: Metadata = { title: "My Documents — WakeelConnect" };

// My Documents (screen 25): upload card and filterable documents, with tips and help in the right rail. The mockup's
// storage meter is left out: the API has no storage quota.
export default async function MyDocumentsPage() {
  const { matters, files, missing } = await getAllDocuments("client");
  const open = matters.filter((m) => m.status === "active" || m.status === "closure_requested").map(({ id, title }) => ({ id, title }));

  return (
    <>
      <PageBanner crumb="Documents" icon={<FolderIcon size={38} />} title="My Documents" subtitle="Upload, view and manage your case-related documents." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <UploadDocument matters={open} />
            {missing > 0 && <PartialNotice>Files from {missing === 1 ? "one case" : `${missing} cases`} couldn&apos;t be loaded. Refresh the page to try again.</PartialNotice>}
            <DocumentsTable files={files} />
          </div>
          <div className="flex flex-col gap-5">
            <TipsCard
              title="Document Tips"
              tips={["Upload clear and readable files.", "Use PDF format for legal documents.", "Keep file size under 10 MB.", "Ensure documents are relevant to your case."]}
            />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
