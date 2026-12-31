"use client";

import Link from "next/link";
import { useState } from "react";
import type { MatterMessage, MatterStatus } from "@/lib/api/matters";
import { formatTime, timeAgo } from "@/lib/format";
import { AttachFileIcon, CallIcon, DoneAllIcon, MoodIcon, SearchIcon, SendIcon, VideocamIcon } from "../icons";
import { MatterStatusChip } from "../dashboard/matter-ui";
import { NeedHelpCard } from "../dashboard/ui";
import { useMatterThread } from "../dashboard/use-matter-thread";
import { PersonPhoto } from "../person-photo";

// Messages (screen 17): one conversation per matter with the client's advocate, the help card under it, and the selected
// thread, which polls for new messages while it is open. The list shows the matter, not a last-message preview: reading a
// thread marks it read, so only the open one is fetched.

export type ClientConversation = { id: string; title: string; lawyerName: string; status: MatterStatus; unread: number; lastActivityAt?: string | null };
export type Me = { name: string; photoUrl?: string | null };

export function ClientInbox({ conversations, selected, messages, me }: { conversations: ClientConversation[]; selected?: ClientConversation; messages: MatterMessage[]; me: Me }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const rows = conversations.filter((c) => !q || [c.lawyerName, c.title].some((s) => s.toLowerCase().includes(q)));
  const unread = conversations.reduce((n, c) => n + (c.id === selected?.id ? 0 : c.unread), 0);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[400px_1fr]">
      <div className="flex min-w-0 flex-col gap-5 self-start">
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
          <h2 className="flex items-center gap-2 px-4 pt-4 font-heading text-xl font-bold text-navy">
            Conversations
            {/* The mockup's count is the unread total, matching the sidebar badge. */}
            {unread > 0 && (
              <span className="flex size-7 items-center justify-center rounded-full bg-brand text-sm text-white">
                {unread}
                <span className="sr-only"> unread</span>
              </span>
            )}
          </h2>
          <label className="m-3 flex items-center rounded-xl border border-line px-3 py-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
            <span className="sr-only">Search conversations</span>
            <SearchIcon size={20} className="mr-2 shrink-0 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search advocates or cases..." className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted" />
          </label>

          {rows.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">
              {conversations.length === 0 ? "No conversations yet. Once you accept an advocate's proposal, you can message them here." : "No conversations match your search."}
            </p>
          ) : (
            <ul className="pb-2">
              {rows.map((c) => {
                const active = c.id === selected?.id;
                return (
                  <li key={c.id} className="border-b border-line last:border-0">
                    <Link
                      href={`/client/messages?matter=${c.id}`}
                      aria-current={active ? "true" : undefined}
                      scroll={false}
                      className={`flex w-full items-center gap-3 border-l-4 px-3 py-3 text-left ${active ? "border-brand bg-mint" : "border-transparent hover:bg-[#f7faf8]"}`}
                    >
                      <PersonPhoto name={c.lawyerName} px={56} className="size-14 rounded-full" />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate font-heading text-[16px] font-bold text-navy">{c.lawyerName}</span>
                          {c.lastActivityAt && <span className="shrink-0 text-[13px] text-body">{timeAgo(c.lastActivityAt)}</span>}
                        </span>
                        <span className="mt-0.5 flex items-center justify-between gap-2">
                          <span className="truncate text-sm text-body">{c.title}</span>
                          {c.unread > 0 && !active && (
                            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                              {c.unread}
                              <span className="sr-only"> unread</span>
                            </span>
                          )}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <NeedHelpCard />
      </div>

      {selected ? <Thread key={selected.id} c={selected} initial={messages} me={me} /> : null}
    </div>
  );
}

function Thread({ c, initial, me }: { c: ClientConversation; initial: MatterMessage[]; me: Me }) {
  const { messages, draft, setDraft, send, sending, error } = useMatterThread(c.id, initial);
  const name = c.lawyerName;
  const round = "flex size-11 items-center justify-center rounded-full bg-mint text-brand hover:bg-mint-strong";

  return (
    <section aria-label={`Conversation with ${name}`} className="flex min-w-0 flex-col self-start overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-5 py-4">
        <PersonPhoto name={name} px={64} className="size-16 rounded-full" />
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-lg font-bold text-navy">{name}</h2>
          <p className="flex flex-wrap items-center gap-2 text-sm text-body">Advocate – {c.title} <MatterStatusChip status={c.status} /></p>
        </div>
        <div className="flex gap-2">
          {/* shortcut: calls need the video provider (data-pending); wire Call and Video when it is chosen. */}
          <button type="button" aria-label={`Call ${name}`} data-pending="Calls" className={round}><CallIcon size={22} /></button>
          <button type="button" aria-label={`Video call ${name}`} data-pending="Video calls" className={round}><VideocamIcon size={22} /></button>
        </div>
      </header>

      <ol aria-live="polite" className="flex flex-col gap-4 px-4 py-5 sm:px-5">
        {messages.length === 0 && <li className="py-6 text-center text-sm text-muted">No messages yet. Say hello to {name}.</li>}
        {messages.map((m) => {
          const mine = m.senderRole === "client";
          return (
            <li key={m.id} className={`flex items-end gap-3 ${mine ? "flex-row-reverse" : ""}`}>
              <PersonPhoto name={mine ? me.name : name} photoUrl={mine ? me.photoUrl : undefined} px={44} className="size-11 rounded-full" />
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] text-ink sm:max-w-[70%] ${mine ? "bg-[#dff1e6]" : "bg-[#f0f2f4]"}`}>
                <p className="break-words whitespace-pre-line">{m.body}</p>
                <p className="mt-1 flex items-center justify-end gap-1 text-xs text-body">
                  {formatTime(m.sentAt)}
                  {mine && m.readAt && (
                    <>
                      <DoneAllIcon size={16} className="text-[#14894a]" />
                      <span className="sr-only">Seen</span>
                    </>
                  )}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* shortcut: the messages API carries text only, so attachments and emoji keep data-pending; share files from My Documents. */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="border-t border-line px-4 py-4 sm:px-5"
      >
        <div className="flex gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-1 rounded-xl border border-line px-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
            <button type="button" aria-label="Attach file" data-pending="Attachments" className="flex size-9 shrink-0 items-center justify-center rounded-full text-brand hover:bg-mint">
              <AttachFileIcon size={22} />
            </button>
            <label htmlFor="client-message-input" className="sr-only">Message {name}</label>
            <input id="client-message-input" type="text" value={draft} maxLength={4000} onChange={(e) => setDraft(e.target.value)} placeholder="Type your message..." className="min-w-0 flex-1 bg-transparent py-3 text-[15px] text-ink outline-none placeholder:text-muted" />
            <button type="button" aria-label="Insert emoji" data-pending="Emoji" className="flex size-9 shrink-0 items-center justify-center rounded-full text-navy hover:bg-mint">
              <MoodIcon size={22} />
            </button>
          </div>
          <button type="submit" disabled={sending || !draft.trim()} className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand px-4 font-heading text-[15px] font-bold text-white hover:bg-brand-deep disabled:opacity-60 sm:px-5">
            <span className="sr-only sm:not-sr-only">Send</span>
            <SendIcon size={22} className="-rotate-[25deg]" />
          </button>
        </div>
        {error && <p role="alert" className="mt-2 text-sm font-medium text-[#c62828]">{error}</p>}
      </form>
    </section>
  );
}
