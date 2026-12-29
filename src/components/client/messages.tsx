"use client";

import { useState } from "react";
import { AttachFileIcon, CallIcon, DescriptionIcon, DoneAllIcon, DownloadIcon, MoodIcon, SearchIcon, SendIcon, VideocamIcon } from "../icons";
import { Avatar, NeedHelpCard } from "../dashboard/ui";
import { CLIENT_CONVERSATIONS, CLIENT_USER, findAdvocate } from "./client-data";

// Messages (screen 17): conversation list with search and unread badges, the help card under it, and the selected thread.

type Conversation = (typeof CLIENT_CONVERSATIONS)[number];

const advocateOf = (c: Conversation) => findAdvocate(c.advocateId);
const timeOf = (at: string) => at.split(" · ")[1] ?? at;
const UNREAD = CLIENT_CONVERSATIONS.reduce((n, c) => n + c.unread, 0);

export function ClientInbox() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(CLIENT_CONVERSATIONS[0]?.advocateId);

  const q = query.trim().toLowerCase();
  const rows = CLIENT_CONVERSATIONS.filter((c) => !q || [advocateOf(c)?.name ?? "", ...c.messages.map((m) => m.text)].join(" ").toLowerCase().includes(q));
  const selected = CLIENT_CONVERSATIONS.find((c) => c.advocateId === selectedId);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[400px_1fr]">
      <div className="flex min-w-0 flex-col gap-5 self-start">
        <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
          <h2 className="flex items-center gap-2 px-4 pt-4 font-heading text-xl font-bold text-navy">
            Conversations
            {/* The mockup's count is the unread total, matching the sidebar badge. */}
            <span className="flex size-7 items-center justify-center rounded-full bg-brand text-sm text-white">
              {UNREAD}
              <span className="sr-only"> unread</span>
            </span>
          </h2>
          <label className="m-3 flex items-center rounded-xl border border-line px-3 py-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
            <span className="sr-only">Search messages</span>
            <SearchIcon size={20} className="mr-2 shrink-0 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search messages..." className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted" />
          </label>

          {rows.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted">No conversations match your search.</p>
          ) : (
            <ul className="pb-2">
              {rows.map((c) => {
                const advocate = advocateOf(c);
                const last = c.messages[c.messages.length - 1];
                const active = c.advocateId === selectedId;
                return (
                  <li key={c.advocateId} className="border-b border-line last:border-0">
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedId(c.advocateId)}
                      className={`flex w-full items-center gap-3 border-l-4 px-3 py-3 text-left ${active ? "border-brand bg-mint" : "border-transparent hover:bg-[#f7faf8]"}`}
                    >
                      <Avatar name={advocate?.name ?? "Advocate"} photo={advocate?.photo} size={56} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate font-heading text-[16px] font-bold text-navy">{advocate?.name}</span>
                          <span className="shrink-0 text-[13px] text-body">{c.lastAt}</span>
                        </span>
                        <span className="mt-0.5 flex items-center justify-between gap-2">
                          <span className="truncate text-sm text-body">{last?.text}</span>
                          {c.unread > 0 && (
                            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                              {c.unread}
                              <span className="sr-only"> unread</span>
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
        <NeedHelpCard />
      </div>

      {selected ? <Thread c={selected} /> : null}
    </div>
  );
}

function Thread({ c }: { c: Conversation }) {
  const advocate = advocateOf(c);
  const name = advocate?.name ?? "Advocate";
  const round = "flex size-11 items-center justify-center rounded-full bg-mint text-brand hover:bg-mint-strong";

  return (
    <section aria-label={`Conversation with ${name}`} className="flex min-w-0 flex-col self-start overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-5 py-4">
        <Avatar name={name} photo={advocate?.photo} size={64} />
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-lg font-bold text-navy">{name}</h2>
          <p className="text-sm text-body">Advocate – {advocate?.city}</p>
        </div>
        <div className="flex gap-2">
          {/* shortcut: calls need the video provider (data-pending); wire Call and Video when it is chosen. */}
          <button type="button" aria-label={`Call ${name}`} data-pending="Calls" className={round}><CallIcon size={22} /></button>
          <button type="button" aria-label={`Video call ${name}`} data-pending="Video calls" className={round}><VideocamIcon size={22} /></button>
        </div>
      </header>

      <ol className="flex flex-col gap-4 px-4 py-5 sm:px-5">
        {c.messages.map((m) => {
          const mine = m.from === "client";
          return (
            <li key={m.at + m.text} className={`flex items-end gap-3 ${mine ? "flex-row-reverse" : ""}`}>
              <Avatar name={mine ? CLIENT_USER.name : name} photo={mine ? CLIENT_USER.photo : advocate?.photo} size={44} />
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] text-ink sm:max-w-[70%] ${mine ? "bg-[#dff1e6]" : "bg-[#f0f2f4]"}`}>
                <p className="whitespace-pre-line">{m.text}</p>
                {m.file && (
                  <p className="mt-2 flex items-center gap-2 rounded-lg bg-white/80 px-3 py-2 text-sm">
                    <DescriptionIcon size={24} className="shrink-0 text-[#2563c9]" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-navy">{m.file.name}</span>
                      <span className="block text-body">{m.file.sizeKb} KB</span>
                    </span>
                    {/* shortcut: files aren't stored yet (data-pending); wire Download to the file storage URL. */}
                    <button type="button" aria-label={`Download ${m.file.name}`} data-pending="Downloads" className="flex size-9 shrink-0 items-center justify-center rounded-full text-navy hover:bg-mint">
                      <DownloadIcon size={20} />
                    </button>
                  </p>
                )}
                <p className="mt-1 flex items-center justify-end gap-1 text-xs text-body">
                  {timeOf(m.at)}
                  {mine && <DoneAllIcon size={16} className="text-[#14894a]" />}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* shortcut: attachments, emoji and sending need the messages API (data-pending); wire the composer to it. */}
      <div className="border-t border-line px-4 py-4 sm:px-5">
        <div className="flex gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-1 rounded-xl border border-line px-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
            <button type="button" aria-label="Attach file" data-pending="Attachments" className="flex size-9 shrink-0 items-center justify-center rounded-full text-brand hover:bg-mint">
              <AttachFileIcon size={22} />
            </button>
            <label htmlFor="client-message-input" className="sr-only">Message {name}</label>
            <input id="client-message-input" type="text" placeholder="Type your message..." className="min-w-0 flex-1 bg-transparent py-3 text-[15px] text-ink outline-none placeholder:text-muted" />
            <button type="button" aria-label="Insert emoji" data-pending="Emoji" className="flex size-9 shrink-0 items-center justify-center rounded-full text-navy hover:bg-mint">
              <MoodIcon size={22} />
            </button>
          </div>
          <button type="button" data-pending="Sending messages" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-brand px-4 font-heading text-[15px] font-bold text-white hover:bg-brand-deep sm:px-5">
            <span className="sr-only sm:not-sr-only">Send</span>
            <SendIcon size={22} className="-rotate-[25deg]" />
          </button>
        </div>
      </div>
    </section>
  );
}
