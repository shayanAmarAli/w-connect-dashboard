"use client";

import Link from "next/link";
import { useState } from "react";
import type { MatterMessage, MatterStatus } from "@/lib/api/matters";
import { formatTime, timeAgo } from "@/lib/format";
import { ArchiveIcon, AttachFileIcon, CallIcon, ChatIcon, DescriptionIcon, DoneAllIcon, FilterListIcon, FolderIcon, ImageIcon, SearchIcon, SendIcon, VideocamIcon } from "../icons";
import { PersonPhoto } from "../person-photo";
import { MatterStatusChip } from "./matter-ui";
import { useMatterThread } from "./use-matter-thread";

// Messages (screen 36): one conversation per case (matter), with tabs and search, and the selected case's thread, which
// polls for new messages while it is open. The list can't show a last-message preview: reading a thread marks it read,
// so only the open thread is fetched.

export type Conversation = { id: string; title: string; clientName: string; status: MatterStatus; unread: number; lastActivityAt?: string | null };
export type Me = { name: string; photoUrl?: string | null };

const TABS = [
  { key: "all", label: "All Messages", match: () => true },
  { key: "unread", label: "Unread", match: (c: Conversation) => c.unread > 0 },
  // shortcut: the API has no archive; closed and completed cases stand in for archived conversations.
  { key: "archived", label: "Archived", match: (c: Conversation) => c.status === "completed" || c.status === "closed" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function MessagesInbox({ conversations, selected, messages, me }: { conversations: Conversation[]; selected?: Conversation; messages: MatterMessage[]; me: Me }) {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");

  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const q = query.trim().toLowerCase();
  const rows = conversations.filter(current.match).filter((c) => !q || [c.clientName, c.title].some((s) => s.toLowerCase().includes(q)));

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[400px_1fr]">
      <section className="min-w-0 self-start overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
        <div role="group" aria-label="Filter conversations" className="flex flex-wrap gap-2 p-3">
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <button
                key={t.key}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${active ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"}`}
              >
                {t.key === "all" && <ChatIcon size={18} />}
                {t.key === "unread" && <span aria-hidden className={`size-2 rounded-full ${active ? "bg-white" : "bg-[#2563c9]"}`} />}
                {t.key === "archived" && <ArchiveIcon size={18} className={active ? undefined : "text-brand"} />}
                {t.label} ({conversations.filter(t.match).length})
              </button>
            );
          })}
        </div>
        <div className="flex gap-2 px-3 pb-3">
          <label className="flex min-w-0 flex-1 items-center rounded-xl border border-line px-3 py-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
            <span className="sr-only">Search clients</span>
            <SearchIcon size={20} className="mr-2 shrink-0 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clients or cases..." className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted" />
          </label>
          {/* shortcut: no filter options designed yet (data-pending shows a notice); open a filter menu once the messages API supports it. */}
          <button type="button" data-pending="Filters" aria-label="Filter conversations" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-mint text-brand hover:bg-mint-strong">
            <FilterListIcon size={22} />
          </button>
        </div>

        {rows.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">
            {conversations.length === 0 ? "No conversations yet. Each case you take on gets its own thread with the client." : tab === "archived" ? "No archived conversations." : "No conversations match your search."}
          </p>
        ) : (
          <ul className="px-2 pb-2">
            {rows.map((c) => {
              const active = c.id === selected?.id;
              return (
                <li key={c.id} className="border-b border-line last:border-0">
                  <Link
                    href={`/advocate/messages?matter=${c.id}`}
                    aria-current={active ? "true" : undefined}
                    scroll={false}
                    className={`my-1 flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left ${active ? "bg-mint" : "hover:bg-[#f7faf8]"}`}
                  >
                    <PersonPhoto name={c.clientName} px={56} className="size-14 rounded-full" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate font-heading text-[16px] font-bold text-navy">{c.clientName}</span>
                        {c.unread > 0 && !active && (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                            {c.unread}
                            <span className="sr-only"> unread</span>
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-body">{c.title}</span>
                    </span>
                    {c.lastActivityAt && <span className="shrink-0 text-[13px] text-body">{timeAgo(c.lastActivityAt)}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {selected ? <Thread key={selected.id} c={selected} initial={messages} me={me} /> : null}
    </div>
  );
}

function Thread({ c, initial, me }: { c: Conversation; initial: MatterMessage[]; me: Me }) {
  const { messages, draft, setDraft, send, sending, error } = useMatterThread(c.id, initial);
  const name = c.clientName;
  const outline = "inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 font-heading text-sm font-bold text-navy hover:border-brand";

  return (
    <section aria-label={`Conversation with ${name}`} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-5 py-4">
        <PersonPhoto name={name} px={64} className="size-16 rounded-full" />
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-lg font-bold text-navy">{name}</h2>
          <p className="flex flex-wrap items-center gap-2 text-sm text-body">Client • {c.title} <MatterStatusChip status={c.status} /></p>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* shortcut: calls need the video provider (data-pending shows a notice); wire Call and Video when it is chosen. */}
          <button type="button" data-pending="Calls" className={outline}><CallIcon size={18} className="text-brand" /> Call</button>
          <button type="button" data-pending="Video calls" className={outline}><VideocamIcon size={18} className="text-brand" /> Video</button>
          <Link href={`/advocate/cases/${c.id}`} className={outline}><FolderIcon size={18} className="text-brand" /> View Case</Link>
        </div>
      </header>

      <ol aria-live="polite" className="flex flex-1 flex-col gap-4 px-4 py-5 sm:px-5">
        {messages.length === 0 && <li className="py-6 text-center text-sm text-muted">No messages yet. Say hello to {name}.</li>}
        {messages.map((m) => {
          const mine = m.senderRole === "lawyer";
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

      {/* shortcut: the messages API carries text only, so attachments keep data-pending; share files from the case's Documents. */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
        className="border-t border-line px-4 py-4 sm:px-5"
      >
        <div className="flex flex-wrap gap-2">
          {[
            { label: "Attach File", icon: <AttachFileIcon size={18} /> },
            { label: "Upload Image", icon: <ImageIcon size={18} /> },
            { label: "Upload Doc", icon: <DescriptionIcon size={18} /> },
          ].map((b) => (
            <button key={b.label} type="button" data-pending="Attachments" className="inline-flex items-center gap-1.5 rounded-full border border-line bg-[#f7faf8] px-3 py-1.5 text-[13px] text-ink hover:border-brand">
              <span className="text-ink">{b.icon}</span>
              {b.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <label htmlFor="message-input" className="sr-only">Message {name}</label>
          <textarea
            id="message-input"
            rows={2}
            value={draft}
            maxLength={4000}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Type your message..."
            className="min-w-0 flex-1 resize-none rounded-xl border border-line px-4 py-3 text-[15px] text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
          <button type="submit" disabled={sending || !draft.trim()} aria-label="Send message" className="flex w-16 shrink-0 items-center justify-center rounded-xl bg-brand text-white hover:bg-brand-deep disabled:opacity-60">
            <SendIcon size={26} className="-rotate-[25deg]" />
          </button>
        </div>
        {error && <p role="alert" className="mt-2 text-sm font-medium text-[#c62828]">{error}</p>}
      </form>
    </section>
  );
}
