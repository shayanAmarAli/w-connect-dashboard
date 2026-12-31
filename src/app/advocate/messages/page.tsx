import type { Metadata } from "next";
import { MessagesInbox } from "@/components/dashboard/messages";
import { PageBanner } from "@/components/dashboard/ui";
import { ChatIcon } from "@/components/icons";
import { getMatters, getMessages } from "@/lib/api/matters";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Messages — WakeelConnect" };

// Messages (screen 36): conversation list and the selected thread; no right rail, as in the mockup. ?matter= picks the
// thread (default: the most recently active case).
export default async function MessagesPage({ searchParams }: PageProps<"/advocate/messages">) {
  const [user, matters, { matter }] = await Promise.all([requireUser("lawyer"), getMatters("lawyer"), searchParams]);
  const conversations = matters
    .map(({ id, title, clientName, status, unread, lastActivityAt }) => ({ id, title, clientName, status, unread, lastActivityAt }))
    .sort((a, b) => (b.lastActivityAt ?? "").localeCompare(a.lastActivityAt ?? ""));
  const selected = conversations.find((c) => c.id === matter) ?? conversations[0];
  const messages = selected ? await getMessages(selected.id) : [];

  return (
    <>
      <PageBanner crumb="Messages" icon={<ChatIcon size={38} />} title="Messages" subtitle="Communicate with your clients securely." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <MessagesInbox conversations={conversations} selected={selected} messages={messages} me={{ name: user.name ?? "You", photoUrl: user.photoUrl }} />
      </div>
    </>
  );
}
