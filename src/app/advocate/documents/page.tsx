import type { Metadata } from "next";
import { DocumentsBrowser } from "@/components/dashboard/documents";
import { PartialNotice } from "@/components/dashboard/page-states";
import { PageBanner } from "@/components/dashboard/ui";
import { FolderIcon } from "@/components/icons";
import { getAllDocuments } from "@/lib/api/matters";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Documents — WakeelConnect" };

// Documents (screen 37): filterable table of the files on the advocate's cases, with the selected file and quick actions
// in the rail. The mockup's storage meter is left out: the API has no storage quota.
export default async function DocumentsPage() {
  const [user, { matters, files, missing }] = await Promise.all([requireUser("lawyer"), getAllDocuments("lawyer")]);
  const open = matters.filter((m) => m.status === "active" || m.status === "closure_requested").map(({ id, title }) => ({ id, title }));

  return (
    <>
      <PageBanner crumb="Documents" icon={<FolderIcon size={38} />} title="Documents" subtitle="Manage your case documents and files securely." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        {missing > 0 && <PartialNotice>Files from {missing === 1 ? "one case" : `${missing} cases`} couldn&apos;t be loaded. Refresh the page to try again.</PartialNotice>}
        <DocumentsBrowser files={files} matters={open} me={user.name ?? ""} />
      </div>
    </>
  );
}
