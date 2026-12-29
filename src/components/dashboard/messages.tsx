"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArchiveIcon,
  AttachFileIcon,
  CallIcon,
  ChatIcon,
  DescriptionIcon,
  DoneAllIcon,
  FilterListIcon,
  ForumIcon,
  ImageIcon,
  PersonIcon,
  SearchIcon,
  SendIcon,
  VideocamIcon,
} from "../icons";
import { type Conversation, CONVERSATIONS } from "./messages-data";
import { DOCUMENTS, findClient, formatSize } from "./sample-data";
import { Avatar } from "./ui";

// Messages (screen 36): conversation list with tabs and search, and the selected thread. The per-client view with
// document sharing is Client Communication (59, decision B5), linked from the thread header.

const ADVOCATE = { name: "Ayesha Khan", photo: "/images/people/ayesha-khan.webp" };

const TABS = [
  { key: "all", label: "All Messages", match: () => true },
  { key: "unread", label: "Unread", match: (c: Conversation) => c.unread > 0 },
  // shortcut: nothing is archived in the sample data; read the flag from the messages API.
  { key: "archived", label: "Archived", match: () => false },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const clientOf = (c: Conversation) => findClient(c.clientId);
const timeOf = (at: string) => at.split(" · ")[1] ?? at;

export function MessagesInbox() {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(CONVERSATIONS[0]?.clientId);

  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const q = query.trim().toLowerCase();
  const rows = CONVERSATIONS.filter(current.match).filter((c) => !q || (clientOf(c)?.name ?? "").toLowerCase().includes(q));
  const selected = CONVERSATIONS.find((c) => c.clientId === selectedId);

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
                {t.label}
                {t.key !== "archived" && ` (${CONVERSATIONS.filter(t.match).length})`}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2 px-3 pb-3">
          <label className="flex min-w-0 flex-1 items-center rounded-xl border border-line px-3 py-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
            <span className="sr-only">Search clients</span>
              <SearchIcon size={20} className="mr-2 shrink-0 text-muted" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search clients..." className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted" />
          </label>
          {/* shortcut: no filter options designed yet (data-pending shows a notice); open a filter menu once the messages API supports it. */}
          <button type="button" data-pending="Filters" aria-label="Filter conversations" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-mint text-brand hover:bg-mint-strong">
            <FilterListIcon size={22} />
          </button>
        </div>

        {rows.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">{tab === "archived" ? "No archived conversations." : "No conversations match your search."}</p>
        ) : (
          <ul className="px-2 pb-2">
            {rows.map((c) => {
              const client = clientOf(c);
              const last = c.messages[c.messages.length - 1];
              const active = c.clientId === selectedId;
              return (
                <li key={c.clientId} className="border-b border-line last:border-0">
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedId(c.clientId)}
                    className={`my-1 flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left ${active ? "bg-mint" : "hover:bg-[#f7faf8]"}`}
                  >
                    <Avatar name={client?.name ?? "Client"} photo={client?.photo} size={56} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate font-heading text-[16px] font-bold text-navy">{client?.name}</span>
                        {c.unread > 0 && (
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                            {c.unread}
                            <span className="sr-only"> unread</span>
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-body">{last?.text}</span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1 text-[13px] text-body">
                      {c.lastAt}
                      <DoneAllIcon size={18} className="text-[#14894a]" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {selected ? <Thread c={selected} /> : null}
    </div>
  );
}

function Thread({ c }: { c: Conversation }) {
  const client = clientOf(c);
  const name = client?.name ?? "Client";
  const outline = "inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 font-heading text-sm font-bold text-navy hover:border-brand";

  return (
    <section aria-label={`Conversation with ${name}`} className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line px-5 py-4">
        <Avatar name={name} photo={client?.photo} size={64} />
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-lg font-bold text-navy">{name}</h2>
          <p className="text-sm text-body">Client • {c.area}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* shortcut: calls need the video provider (data-pending shows a notice); wire Call and Video when it is chosen. */}
          <button type="button" data-pending="Calls" className={outline}><CallIcon size={18} className="text-brand" /> Call</button>
          <button type="button" data-pending="Video calls" className={outline}><VideocamIcon size={18} className="text-brand" /> Video</button>
          <Link href={`/advocate/clients/${c.clientId}`} className={outline}><PersonIcon size={18} className="text-brand" /> View Profile</Link>
          <Link href={`/advocate/clients/${c.clientId}/communication`} aria-label={`Communication and documents with ${name}`} title="Communication & documents" className="flex size-10 items-center justify-center rounded-full border border-line text-brand hover:border-brand">
            <ForumIcon size={20} />
          </Link>
        </div>
      </header>

      <ol className="flex flex-1 flex-col gap-4 px-4 py-5 sm:px-5">
        {c.messages.map((m) => {
          const mine = m.from === "advocate";
          const doc = m.file && DOCUMENTS.find((d) => d.name === m.file?.name);
          return (
            <li key={m.at + m.text} className={`flex items-end gap-3 ${mine ? "flex-row-reverse" : ""}`}>
              <Avatar name={mine ? ADVOCATE.name : name} photo={mine ? ADVOCATE.photo : client?.photo} size={44} />
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-[15px] text-ink sm:max-w-[70%] ${mine ? "bg-[#dff1e6]" : "bg-[#f0f2f4]"}`}>
                <p className="whitespace-pre-line">{m.text}</p>
                {m.file && (
                  <p className="mt-2 flex items-center gap-2 rounded-lg bg-white/80 px-3 py-2 text-sm">
                    <DescriptionIcon size={20} className="shrink-0 text-[#2563c9]" />
                    {doc ? (
                      <Link href={`/advocate/documents/${doc.id}`} className="min-w-0 truncate font-semibold text-navy hover:text-brand hover:underline">{m.file.name}</Link>
                    ) : (
                      <span className="min-w-0 truncate font-semibold text-navy">{m.file.name}</span>
                    )}
                    <span className="shrink-0 text-body">{formatSize(m.file.sizeKb)}</span>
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

      {/* shortcut: attachments and sending need the messages API (data-pending shows a notice); wire the composer to it. */}
      <div className="border-t border-line px-4 py-4 sm:px-5">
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
          <textarea id="message-input" rows={2} placeholder="Type your message..." className="min-w-0 flex-1 resize-none rounded-xl border border-line px-4 py-3 text-[15px] text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20" />
          <button type="button" data-pending="Sending messages" aria-label="Send message" className="flex w-16 shrink-0 items-center justify-center rounded-xl bg-brand text-white hover:bg-brand-deep">
            <SendIcon size={26} className="-rotate-[25deg]" />
          </button>
        </div>
      </div>
    </section>
  );
}
