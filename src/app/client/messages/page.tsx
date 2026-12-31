import type { Metadata } from "next";
import { ClientInbox } from "@/components/client/messages";
import { PageBanner } from "@/components/dashboard/ui";
import { ChatIcon } from "@/components/icons";
import { getMatters, getMessages } from "@/lib/api/matters";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Messages — WakeelConnect" };

// Messages (screen 17): conversations with the help card under them, and the selected thread; no right rail. ?matter=
// picks the thread (default: the most recently active matter).
export default async function MessagesPage({ searchParams }: PageProps<"/client/messages">) {
  const [user, matters, { matter }] = await Promise.all([requireUser(), getMatters("client"), searchParams]);
  const conversations = matters
    .map(({ id, title, lawyerName, status, unread, lastActivityAt }) => ({ id, title, lawyerName, status, unread, lastActivityAt }))
    .sort((a, b) => (b.lastActivityAt ?? "").localeCompare(a.lastActivityAt ?? ""));
  const selected = conversations.find((c) => c.id === matter) ?? conversations[0];
  const messages = selected ? await getMessages(selected.id) : [];

  return (
    <>
      <PageBanner crumb="Messages" icon={<ChatIcon size={38} />} title="Messages" subtitle="Chat with your advocate and get updates on your case." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <ClientInbox conversations={conversations} selected={selected} messages={messages} me={{ name: user.name ?? "You", photoUrl: user.photoUrl }} />
      </div>
    </>
  );
}
