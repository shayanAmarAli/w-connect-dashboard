import type { Metadata } from "next";
import { MyTickets, TicketForm, TicketFormFaqs } from "@/components/client/support";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { HeadsetMicIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Submit a Support Ticket — WakeelConnect" };

// Submit a Support Ticket (screen 28): two-step form (describe, then review) with FAQs, existing tickets and the standard
// Need Help card in place of "Need Immediate Help?" (design-variants C1).
export default function NewTicketPage() {
  return (
    <>
      <PageBanner
        crumb="Support Ticket"
        parents={[{ label: "Help & Support", href: "/client/support" }]}
        icon={<HeadsetMicIcon size={38} />}
        title="Submit a Support Ticket"
        subtitle="Tell us about your issue and we'll get back to you as soon as possible."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_420px]">
        <div className="min-w-0">
          <TicketForm />
        </div>
        <div className="flex flex-col gap-5">
          <TicketFormFaqs />
          <MyTickets />
          <NeedHelpCard />
        </div>
      </div>
    </>
  );
}
