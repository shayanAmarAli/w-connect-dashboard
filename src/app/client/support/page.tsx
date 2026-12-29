import type { Metadata } from "next";
import { ChatWithSupport, FaqCard, MyTickets, SupportChannels, TrustStrip } from "@/components/client/support";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { HeadsetMicIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Help & Support — WakeelConnect" };

// Help & Support (screen 21): channel cards, FAQs and the trust strip. The standard Need Help card stands in for the
// mockup's "Need More Help?" card (design-variants C1); My Support Tickets links to each ticket (29).
export default function SupportPage() {
  return (
    <>
      <PageBanner crumb="Help & Support" icon={<HeadsetMicIcon size={38} />} title="Help & Support" subtitle="We're here to help you. Get assistance anytime, anywhere." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <SupportChannels />
        <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
          <div className="min-w-0">
            <FaqCard />
          </div>
          <div className="flex flex-col gap-5">
            <MyTickets />
            <NeedHelpCard />
            <ChatWithSupport />
          </div>
        </div>
        <TrustStrip />
      </div>
    </>
  );
}
