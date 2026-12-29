import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseSummary, ClientDocuments, ClientNotes, ClientProfile, ConsultationHistory } from "@/components/dashboard/clients";
import { messageHref } from "@/components/dashboard/clients-data";
import { CLIENTS, findClient } from "@/components/dashboard/sample-data";
import { PageBanner, QuickActions } from "@/components/dashboard/ui";
import { CalendarMonthIcon, ChatIcon, EditIcon, FolderIcon, GroupsIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Client Details — WakeelConnect" };

// Every sample client gets a prerendered page; other ids are a 404.
export function generateStaticParams() {
  return CLIENTS.map((c) => ({ id: c.id }));
}

// Client Details (screen 56): profile, consultations and documents, with the case summary, quick actions and notes in the
// right rail. Send Message and Share Document open the client's thread (59) when there is one.
export default async function ClientDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const client = findClient((await params).id);
  if (!client) notFound();
  const chat = messageHref(client.id);

  return (
    <>
      <PageBanner
        crumb="Client Details"
        parents={[{ label: "Clients", href: "/advocate/clients" }]}
        icon={<GroupsIcon size={38} />}
        title="Client Details"
        subtitle="View client information, case details and interaction history."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_420px]">
        <div className="flex min-w-0 flex-col gap-5">
          <ClientProfile client={client} />
          <ConsultationHistory client={client} />
          <ClientDocuments client={client} />
        </div>
        <div className="flex flex-col gap-5">
          <CaseSummary client={client} />
          <QuickActions
            items={[
              { label: "Book New Consultation", href: "/advocate/calendar", icon: <CalendarMonthIcon size={24} /> },
              { label: "Send Message", href: chat, icon: <ChatIcon size={24} /> },
              { label: "Share Document", href: chat === "/advocate/messages" ? "/advocate/documents" : chat, icon: <FolderIcon size={24} /> },
              { label: "Add Note", href: "#client-note", icon: <EditIcon size={24} /> },
            ]}
          />
          <ClientNotes client={client} />
        </div>
      </div>
    </>
  );
}
