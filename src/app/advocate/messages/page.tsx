import type { Metadata } from "next";
import { MessagesInbox } from "@/components/dashboard/messages";
import { PageBanner } from "@/components/dashboard/ui";
import { ChatIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Messages — WakeelConnect" };

// Messages (screen 36): conversation list and the selected thread; no right rail, as in the mockup.
export default function MessagesPage() {
  return (
    <>
      <PageBanner crumb="Messages" icon={<ChatIcon size={38} />} title="Messages" subtitle="Communicate with your clients securely." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <MessagesInbox />
      </div>
    </>
  );
}
