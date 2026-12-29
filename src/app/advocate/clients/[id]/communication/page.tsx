import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UPCOMING } from "@/components/dashboard/appointments-data";
import { ChatActivity, ClientChat, ShareDocument } from "@/components/dashboard/clients";
import { CONVERSATIONS, findConversation } from "@/components/dashboard/messages-data";
import { casesForClient, findClient } from "@/components/dashboard/sample-data";
import { NeedHelpCard, PageBanner, QuickActions } from "@/components/dashboard/ui";
import { CalendarMonthIcon, ChatIcon, DescriptionIcon, MailIcon, VideocamIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Client Communication — WakeelConnect" };

// Only clients with a conversation have this page (design-variants B5: the per-client view of Messages).
export function generateStaticParams() {
  return CONVERSATIONS.map((c) => ({ id: c.clientId }));
}

// Client Communication & Document Sharing (screen 59): the client's thread and recent activity, with document sharing,
// quick actions and help in the right rail. Quick actions open the closest existing page until sharing has a backend.
export default async function ClientCommunicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const client = findClient(id);
  const conversation = findConversation(id);
  if (!client || !conversation) notFound();
  const nextCall = UPCOMING.find((a) => a.client.id === id && a.mode === "Video Call");
  const firstCase = casesForClient(id)[0];

  return (
    <>
      <PageBanner
        crumb="Client Communication"
        parents={[{ label: "Clients", href: "/advocate/clients" }, { label: client.name, href: `/advocate/clients/${id}` }]}
        icon={<ChatIcon size={38} />}
        title="Client Communication & Document Sharing"
        subtitle="Send messages, share documents and keep your client informed."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_420px]">
        <div className="flex min-w-0 flex-col gap-5">
          <ClientChat client={client} conversation={conversation} />
          <ChatActivity conversation={conversation} />
        </div>
        <div className="flex flex-col gap-5">
          <ShareDocument client={client} />
          <QuickActions
            items={[
              { label: "Send Message", href: "#composer", icon: <MailIcon size={24} /> },
              { label: "Start Video Call", href: nextCall ? `/advocate/appointments/${nextCall.id}` : "/advocate/appointments", icon: <VideocamIcon size={24} /> },
              { label: "Share Calendar", href: "/advocate/availability", icon: <CalendarMonthIcon size={24} /> },
              { label: "Share Case Update", href: firstCase ? `/advocate/cases/${firstCase.id}` : "/advocate/cases", icon: <DescriptionIcon size={24} /> },
            ]}
          />
          <NeedHelpCard />
        </div>
      </div>
    </>
  );
}
