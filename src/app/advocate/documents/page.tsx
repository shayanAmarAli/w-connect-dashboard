import type { Metadata } from "next";
import { DocumentsBrowser } from "@/components/dashboard/documents";
import { PageBanner } from "@/components/dashboard/ui";
import { FolderIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Documents — WakeelConnect" };

// Documents (screen 37): filterable table of case files, with the selected file, quick actions and storage in the rail.
export default function DocumentsPage() {
  return (
    <>
      <PageBanner crumb="Documents" icon={<FolderIcon size={38} />} title="Documents" subtitle="Manage your case documents and files securely." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <DocumentsBrowser />
      </div>
    </>
  );
}
