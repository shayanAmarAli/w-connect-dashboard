import type { Metadata } from "next";
import { ClientInbox } from "@/components/client/messages";
import { PageBanner } from "@/components/dashboard/ui";
import { ChatIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Messages — WakeelConnect" };

// Messages (screen 17): conversations with the help card under them, and the selected thread; no right rail.
export default function MessagesPage() {
  return (
    <>
      <PageBanner crumb="Messages" icon={<ChatIcon size={38} />} title="Messages" subtitle="Chat with your advocate and get updates on your case." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <ClientInbox />
      </div>
    </>
  );
}
