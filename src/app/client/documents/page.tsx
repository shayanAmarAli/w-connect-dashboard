import type { Metadata } from "next";
import { DocumentsTable, StorageUsage, UploadDocument } from "@/components/client/documents";
import { NeedHelpCard, PageBanner, TipsCard } from "@/components/dashboard/ui";
import { FolderIcon } from "@/components/icons";

export const metadata: Metadata = { title: "My Documents — WakeelConnect" };

// My Documents (screen 25): upload card and filterable documents, with tips, storage and help in the right rail.
export default function MyDocumentsPage() {
  return (
    <>
      <PageBanner crumb="Documents" icon={<FolderIcon size={38} />} title="My Documents" subtitle="Upload, view and manage your case-related documents." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <UploadDocument />
            <DocumentsTable />
          </div>
          <div className="flex flex-col gap-5">
            <TipsCard
              title="Document Tips"
              tips={["Upload clear and readable files.", "Use PDF format for legal documents.", "Keep file size under 10 MB.", "Ensure documents are relevant to your case."]}
            />
            <StorageUsage />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
