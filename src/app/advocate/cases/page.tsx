import type { Metadata } from "next";
import { CaseBrowser, CaseOverviewStats } from "@/components/dashboard/cases";
import { NeedHelpCard, PageBanner, QuickActions } from "@/components/dashboard/ui";
import { ChatIcon, ContactsIcon, NoteAddIcon, UploadIcon, FolderIcon } from "@/components/icons";
import { getMatters } from "@/lib/api/matters";

export const metadata: Metadata = { title: "My Cases — WakeelConnect" };

// My Cases (screen 33): filterable, searchable case table with a preview of the selected case, and case counts, quick
// actions and help in the right rail. A case (matter) opens when a client accepts the advocate's proposal on their brief,
// so Add New Case opens the open briefs (Consultation Requests).
export default async function CasesPage() {
  const matters = (await getMatters("lawyer")).sort((a, b) => (b.lastActivityAt ?? b.openedAt).localeCompare(a.lastActivityAt ?? a.openedAt));
  return (
    <>
      <PageBanner crumb="My Cases" icon={<FolderIcon size={38} />} title="My Cases" subtitle="Manage your legal cases and track their progress." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <CaseBrowser matters={matters} />
          </div>
          <div className="flex flex-col gap-5">
            <CaseOverviewStats matters={matters} />
            <QuickActions
              items={[
                { label: "Add New Case", href: "/advocate/requests", icon: <NoteAddIcon size={24} /> },
                { label: "Upload Documents", href: "/advocate/documents", icon: <UploadIcon size={24} /> },
                { label: "View Messages", href: "/advocate/messages", icon: <ChatIcon size={24} /> },
                { label: "Contact Client", href: "/advocate/clients", icon: <ContactsIcon size={24} /> },
              ]}
            />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
