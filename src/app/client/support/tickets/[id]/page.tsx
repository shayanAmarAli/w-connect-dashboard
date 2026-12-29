import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findTicket, TICKETS } from "@/components/client/client-data";
import { TicketQuickActions, TicketSummary, TicketThread } from "@/components/client/support";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { HeadsetMicIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Support Ticket Details — WakeelConnect" };

// Every sample ticket gets a prerendered page; other ids are a 404.
export function generateStaticParams() {
  return TICKETS.map((t) => ({ id: t.id }));
}

// Support Ticket Details (screen 29).
export default async function TicketDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const ticket = findTicket((await params).id);
  if (!ticket) notFound();

  return (
    <>
      <PageBanner
        crumb="Ticket Details"
        parents={[{ label: "Help & Support", href: "/client/support" }]}
        icon={<HeadsetMicIcon size={38} />}
        title="Support Ticket Details"
        subtitle="Track your support request and view our replies."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_420px]">
        <div className="min-w-0">
          <TicketThread ticket={ticket} />
        </div>
        <div className="flex flex-col gap-5">
          <TicketSummary ticket={ticket} />
          <TicketQuickActions />
          <NeedHelpCard />
        </div>
      </div>
    </>
  );
}
