"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowForwardIcon,
  AttachFileIcon,
  BalanceIcon,
  CallIcon,
  ChatIcon,
  CheckCircleIcon,
  DescriptionIcon,
  DoneAllIcon,
  DownloadIcon,
  EditIcon,
  EditNoteIcon,
  FolderIcon,
  GroupsIcon,
  HistoryIcon,
  ImageIcon,
  InfoIcon,
  LocationOnIcon,
  LockIcon,
  MailIcon,
  MonitorHeartIcon,
  MoodIcon,
  PersonIcon,
  PushPinIcon,
  SaveIcon,
  SendIcon,
  ShareIcon,
  StarIcon,
  UploadIcon,
  VideocamIcon,
  VisibilityIcon,
  WorkIcon,
} from "../icons";
import { APPOINTMENTS, dateParts } from "./appointments-data";

import { CaseStatusChip } from "./cases";
import { CLIENT_NOTES, clientDocuments } from "./clients-data";
import type { Conversation } from "./messages-data";
import { type Client, casesForClient, formatSize } from "./sample-data";
import { PersonPhoto } from "../person-photo";
import { Avatar, Card, Chip, DocIcon, StatusChip, ViewAll } from "./ui";

// Clients list (no mockup), Client Details (screen 56) and Client Communication & Document Sharing (59). The list reads the
// API; the two detail screens are still sample data.
// shortcut: the API exposes no client id or client profile to advocates, so Client Details and Client Communication stay on
// the sample clients (not linked from the list); wire them once a clients API exists. The chat tabs work in the browser;
// sending, uploading, sharing, downloading and saving notes render as in the mockups.

const th = "px-3 py-2.5 text-left font-semibold whitespace-nowrap text-ink";
const td = "px-3 py-3 align-middle";
const viewLink = "inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-3 py-1 font-heading text-sm font-bold text-brand hover:bg-mint";

export type ClientRow = { name: string; photoUrl?: string | null; consultations: number; matters: number; lastSeen?: string; href: string };

// The clients list is built from the advocate's consultations and matters (see app/advocate/clients/page.tsx); each row
// opens the latest consultation, or the matter when there is no consultation.
export function ClientTable({ clients }: { clients: ClientRow[] }) {
  return (
    <Card icon={<GroupsIcon size={26} />} title={`All Clients (${clients.length})`}>
      {clients.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted">No clients yet. Clients appear here once they book a consultation or hire you for a matter.</p>
      ) : (
        <div className="overflow-x-auto px-2 pb-2">
          <table className="w-full min-w-[620px] text-[14px]">
            <thead className="border-b border-line bg-[#f7faf8]">
              <tr>
                {["Client", "Consultations", "Cases", "Last Consultation", "Action"].map((h) => <th key={h} className={th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.name} className="border-b border-line/70 last:border-0">
                  <td className={td}>
                    <span className="flex items-center gap-3">
                      <PersonPhoto name={c.name} photoUrl={c.photoUrl} px={44} className="size-11 rounded-full" />
                      <span className="font-heading text-[15px] font-bold text-navy">{c.name}</span>
                    </span>
                  </td>
                  <td className={td}>{c.consultations}</td>
                  <td className={td}>{c.matters}</td>
                  <td className={`${td} whitespace-nowrap`}>{c.lastSeen ?? "—"}</td>
                  <td className={td}><Link href={c.href} className={viewLink}><VisibilityIcon size={18} /> View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

// ——— Client Details (56) ———

function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  return (
    <p className="mt-2 flex items-center gap-1 text-[15px] text-ink">
      <span role="img" aria-label={`Rated ${rating} out of 5`} className="flex">
        {[1, 2, 3, 4, 5].map((n) => <StarIcon key={n} size={22} className={n <= Math.round(rating) ? "text-gold" : "text-line"} />)}
      </span>
      <span className="ml-1">{rating}{reviews ? ` (${reviews} Reviews)` : ""}</span>
    </p>
  );
}

export function ClientProfile({ client }: { client: Client }) {
  const hasOpenCase = casesForClient(client.id).some((c) => c.status !== "Resolved");
  return (
    <Card icon={<PersonIcon size={26} />} title="Client Profile">
      <div className="flex flex-wrap items-center gap-6 px-5 pt-2 pb-5">
        <div className="flex flex-col items-center gap-2">
          <Avatar name={client.name} photo={client.photo} size={120} />
          {hasOpenCase && <Chip tone="green"><span aria-hidden className="size-2 rounded-full bg-[#14894a]" /> Active</Chip>}
        </div>
        <div className="min-w-[180px] flex-1">
          <h2 className="flex items-center gap-2 font-heading text-2xl font-bold text-navy">
            {client.name} <CheckCircleIcon size={22} className="text-[#14894a]" />
          </h2>
          <p className="mt-0.5 text-[15px] text-ink">Client since {client.since}</p>
          {client.rating !== undefined && <Stars rating={client.rating} reviews={client.reviews} />}
        </div>
        <ul className="space-y-2.5 text-[15px] text-ink sm:border-l sm:border-line sm:pl-6">
          <li className="flex items-center gap-3"><CallIcon size={20} className="text-brand" /> {client.phone}</li>
          <li className="flex items-center gap-3 break-all"><MailIcon size={20} className="shrink-0 text-brand" /> {client.email}</li>
          <li className="flex items-center gap-3"><LocationOnIcon size={20} className="text-brand" /> {client.city}, Pakistan</li>
        </ul>
      </div>
    </Card>
  );
}

export function ConsultationHistory({ client }: { client: Client }) {
  const rows = APPOINTMENTS.filter((a) => a.client.id === client.id).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <Card icon={<HistoryIcon size={26} />} title="Consultation History" action={<ViewAll href="/advocate/appointments" />}>
      {rows.length === 0 ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">No consultations with {client.name} yet.</p>
      ) : (
        <div className="overflow-x-auto px-2 pb-2">
          <table className="w-full min-w-[580px] text-[14px]">
            <thead className="border-b border-line">
              <tr>
                {["Date", "Time", "Type", "Status"].map((h) => <th key={h} className={th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="border-b border-line/70 last:border-0">
                  <td className={`${td} whitespace-nowrap`}>{dateParts(a.date).long}</td>
                  <td className={`${td} whitespace-nowrap`}>{a.start} – {a.end}</td>
                  <td className={td}>
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      {a.mode === "Video Call" ? <VideocamIcon size={20} className="text-brand" /> : <GroupsIcon size={20} className="text-brand" />}
                      {a.mode}
                    </span>
                  </td>
                  <td className={td}><StatusChip status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

// shortcut: downloads have no backend yet (data-pending shows a notice); wire them to the documents API.
export function ClientDocuments({ client }: { client: Client }) {
  const docs = clientDocuments(client.id);
  return (
    <Card icon={<FolderIcon size={26} />} title="Client Documents" action={<ViewAll href="/advocate/documents" />}>
      {docs.length === 0 ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">No documents for {client.name} yet.</p>
      ) : (
        <ul className="px-5 pb-2">
          {docs.map((d) => (
            <li key={d.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
              <DocIcon kind={d.kind} size={28} />
              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-0.5">
                <Link href={`/advocate/documents/${d.id}`} className="min-w-0 flex-1 basis-48 truncate text-[15px] text-navy hover:text-brand">{d.name}</Link>
                <span className="text-[13px] whitespace-nowrap text-body">{d.uploaded.split(" · ")[0]} • {formatSize(d.sizeKb)}</span>
              </span>
              <button type="button" data-pending="Downloads" aria-label={`Download ${d.name}`} className="rounded-full p-1.5 text-brand hover:bg-mint"><DownloadIcon size={22} /></button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function CaseSummary({ client }: { client: Client }) {
  const cases = casesForClient(client.id);
  return (
    <Card icon={<WorkIcon size={26} />} title="Case Summary">
      {cases.length === 0 ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">No case opened for {client.name} yet. A case is opened once you take on the matter.</p>
      ) : (
        <div className="divide-y divide-line">
          {cases.map((c) => (
            <div key={c.id} className="px-5 pt-2 pb-4">
              <dl className="grid grid-cols-[auto_1fr] items-start gap-x-4 gap-y-3 text-[15px]">
                <dt className="flex items-center gap-2.5 text-ink"><BalanceIcon size={22} className="text-brand" /> Legal Category</dt>
                <dd className="text-navy">{c.type}</dd>
                <dt className="flex items-center gap-2.5 text-ink"><DescriptionIcon size={22} className="text-brand" /> Case Reference</dt>
                <dd className="flex flex-wrap items-center gap-2">
                  <Link href={`/advocate/cases/${c.id}`} className="font-semibold text-navy hover:text-brand">{c.ref}</Link>
                  <CaseStatusChip status={c.status} />
                </dd>
                <dt className="flex items-center gap-2.5 text-ink"><InfoIcon size={22} className="text-brand" /> Issue Description</dt>
                <dd className="line-clamp-2 text-navy">{c.summary}</dd>
              </dl>
              <p className="mt-3 rounded-lg bg-mint px-3 py-2 text-center text-[13px] text-ink">Last Updated: {c.lastUpdate}</p>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

// shortcut: editing and adding notes have no backend yet (data-pending shows a notice); save them through the notes API, private to the advocate.
export function ClientNotes({ client }: { client: Client }) {
  const notes = CLIENT_NOTES[client.id] ?? [];
  return (
    <Card icon={<EditNoteIcon size={26} />} title="Notes">
      <div className="flex flex-col gap-3 px-5 pt-1 pb-5">
        {notes.map((n) => (
          <div key={n.text} className="flex flex-wrap items-center gap-3 rounded-xl bg-[#fff6dc] px-4 py-3">
            <PushPinIcon size={20} className="shrink-0 text-[#8a6d1f]" />
            <div className="min-w-0 flex-1">
              <p className="text-[15px] text-ink">{n.text}</p>
              <p className="mt-0.5 text-[13px] text-body">Added by {n.by} • {n.at}</p>
            </div>
            <button type="button" data-pending="Editing notes" className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand bg-white px-4 py-1.5 font-heading text-sm font-bold text-brand hover:bg-mint">
              <EditIcon size={18} /> Edit
            </button>
          </div>
        ))}
        <label htmlFor="client-note" className="sr-only">Add a note</label>
        <textarea id="client-note" rows={3} placeholder="Add a private note about this client..." className="w-full resize-y rounded-xl border border-line px-4 py-3 text-[15px] text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20" />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-[13px] text-body"><LockIcon size={16} /> Only visible to you</span>
          <button type="button" data-pending="Saving notes" className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
            <SaveIcon size={18} /> Save Note
          </button>
        </div>
      </div>
    </Card>
  );
}

// ——— Client Communication & Document Sharing (59) ———

const CHAT_TABS = [
  { key: "messages", label: "Messages", icon: <ChatIcon size={20} /> },
  { key: "documents", label: "Shared Documents", icon: <FolderIcon size={20} /> },
  { key: "media", label: "Media", icon: <ImageIcon size={20} /> },
] as const;

type ChatTab = (typeof CHAT_TABS)[number]["key"];

const ADVOCATE = { name: "Ayesha Khan", photo: "/images/people/ayesha-khan.webp" };

// shortcut: sending, attaching and emoji have no backend yet (data-pending shows a notice); wire the composer to the messages API.
export function ClientChat({ client, conversation }: { client: Client; conversation: Conversation }) {
  const [tab, setTab] = useState<ChatTab>("messages");
  const shared = clientDocuments(client.id).filter((d) => d.sharedWithClient);
  const media = shared.filter((d) => d.kind === "JPG");

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div className="flex flex-wrap items-center gap-4 border-b border-line p-5">
        <Avatar name={client.name} photo={client.photo} size={88} />
        <div className="min-w-[180px] flex-1">
          <h2 className="flex items-center gap-2 font-heading text-2xl font-bold text-navy">
            {client.name} <CheckCircleIcon size={22} className="text-[#14894a]" />
          </h2>
          <p className="mt-0.5 text-[15px] text-ink">{client.phone} • {client.city}, Pakistan</p>
        </div>
        <Link href={`/advocate/clients/${client.id}`} className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-5 py-2 font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-mint">
          View Profile <ArrowForwardIcon size={18} />
        </Link>
      </div>

      <div role="group" aria-label="Conversation sections" className="grid gap-2 p-3 sm:grid-cols-3">
        {CHAT_TABS.map((t) => {
          const active = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${active ? "border-brand bg-brand text-white" : "border-line bg-[#f4f7fb] text-ink hover:border-brand [&_svg]:text-navy"}`}
            >
              {t.icon}
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "messages" && (
        <>
          <ul className="flex flex-col gap-4 px-4 py-3">
            {conversation.messages.map((m) => {
              const mine = m.from === "advocate";
              const who = mine ? ADVOCATE : client;
              return (
                <li key={m.at + m.text} className={`flex items-end gap-3 ${mine ? "flex-row-reverse" : ""}`}>
                  <Avatar name={who.name} photo={who.photo} size={44} />
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${mine ? "rounded-br-sm bg-[#dcf1e4]" : "rounded-bl-sm bg-[#eef2f6]"}`}>
                    <p className="sr-only">{mine ? "You" : client.name}:</p>
                    <p className="text-[15px] text-ink">{m.text}</p>
                    {m.file && (
                      <p className="mt-2 flex items-center gap-2 rounded-lg bg-white/80 px-3 py-2 text-[13px] text-navy">
                        <DescriptionIcon size={20} className="shrink-0 text-[#2563c9]" />
                        <span className="min-w-0 truncate">{m.file.name}</span>
                        <span className="shrink-0 text-body">{formatSize(m.file.sizeKb)}</span>
                      </p>
                    )}
                    <p className={`mt-1 flex items-center gap-1.5 text-[12px] text-body ${mine ? "justify-end" : ""}`}>
                      {m.at}
                      {mine && <DoneAllIcon size={16} className="text-[#14894a]" />}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center gap-2 border-t border-line p-3">
            <div className="flex min-w-0 flex-1 items-center gap-1 rounded-xl border border-line px-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
              <button type="button" data-pending="Attachments" aria-label="Attach a file" className="rounded-full p-1.5 text-ink hover:bg-mint"><AttachFileIcon size={22} /></button>
              <label htmlFor="composer" className="sr-only">Message {client.name}</label>
              <input id="composer" type="text" placeholder="Type your message..." className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-ink outline-none placeholder:text-muted" />
              <button type="button" data-pending="Emoji" aria-label="Insert emoji" className="rounded-full p-1.5 text-ink hover:bg-mint"><MoodIcon size={22} /></button>
            </div>
            <button type="button" data-pending="Sending messages" aria-label="Send message" className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand text-white hover:bg-brand-deep">
              <SendIcon size={22} className="-rotate-[25deg]" />
            </button>
          </div>
        </>
      )}
      {tab === "documents" && (
        shared.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">No documents shared with {client.name} yet.</p>
        ) : (
          <ul className="px-5 pb-3">
            {shared.map((d) => (
              <li key={d.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
                <DocIcon kind={d.kind} size={30} />
                <span className="min-w-0 flex-1">
                  <Link href={`/advocate/documents/${d.id}`} className="block truncate text-[15px] font-medium text-navy hover:text-brand">{d.name}</Link>
                  <span className="block text-[13px] text-body">{formatSize(d.sizeKb)} • {d.uploaded}</span>
                </span>
              </li>
            ))}
          </ul>
        )
      )}
      {tab === "media" && (
        media.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">No photos shared with {client.name} yet.</p>
        ) : (
          <ul className="px-5 pb-3">
            {media.map((d) => (
              <li key={d.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
                <DocIcon kind={d.kind} size={30} />
                <Link href={`/advocate/documents/${d.id}`} className="min-w-0 flex-1 truncate text-[15px] font-medium text-navy hover:text-brand">{d.name}</Link>
              </li>
            ))}
          </ul>
        )
      )}
    </section>
  );
}

// The latest three events in the thread, newest first.
export function ChatActivity({ conversation }: { conversation: Conversation }) {
  const events = conversation.messages.slice(-3).reverse().map((m) =>
    m.file
      ? { at: m.at, text: `Document shared: ${m.file.name}`, icon: <DescriptionIcon size={20} className="text-[#2563c9]" /> }
      : { at: m.at, text: `${m.from === "advocate" ? "Message sent" : "Message received"}: "${m.text}"`, icon: <ChatIcon size={20} className="text-brand" /> },
  );
  return (
    <Card icon={<MonitorHeartIcon size={26} />} title="Recent Activity" action={<ViewAll href="/advocate/messages" />}>
      <ul className="px-5 pb-2">
        {events.map((e) => (
          <li key={e.at + e.text} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line py-3 text-[14px] last:border-0">
            <span className="flex min-w-0 flex-1 basis-60 items-center gap-3 text-ink">
              {e.icon}
              <span className="min-w-0 truncate">{e.text}</span>
            </span>
            <span className="text-[13px] whitespace-nowrap text-body">{e.at}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// shortcut: upload, download and share have no backend yet (data-pending shows a notice); wire them to the documents API.
export function ShareDocument({ client }: { client: Client }) {
  const files = clientDocuments(client.id).slice(0, 3);
  return (
    <Card icon={<DescriptionIcon size={26} />} title="Share Document">
      <div className="px-5 pt-1 pb-5">
        <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-line bg-[#f7faf8] px-4 py-5 text-center">
          <UploadIcon size={40} className="text-brand" />
          <p className="mt-1 text-[15px] text-ink">Drag &amp; drop files here or click to upload</p>
          <p className="mt-0.5 text-[13px] text-body">Supported: PDF, DOC, DOCX, JPG, PNG (Max 10 MB)</p>
          <button type="button" data-pending="Uploads" className="mt-3 inline-flex items-center gap-2 rounded-full border-[1.5px] border-brand bg-white px-5 py-2 font-heading text-sm font-bold text-brand hover:bg-mint">
            <FolderIcon size={20} /> Browse Files
          </button>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <h3 className="font-heading text-[17px] font-bold text-navy">Popular Files</h3>
          <ViewAll href="/advocate/documents" />
        </div>
        {files.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No files for {client.name} yet.</p>
        ) : (
          <ul className="mt-1">
            {files.map((d) => (
              <li key={d.id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-0">
                <DocIcon kind={d.kind} size={30} />
                <span className="min-w-0 flex-1">
                  <Link href={`/advocate/documents/${d.id}`} className="block truncate text-[15px] font-semibold text-navy hover:text-brand">{d.name}</Link>
                  <span className="block text-[13px] text-body">{formatSize(d.sizeKb)}</span>
                </span>
                <button type="button" data-pending="Downloads" aria-label={`Download ${d.name}`} className="rounded-full p-1.5 text-brand hover:bg-mint"><DownloadIcon size={22} /></button>
                <button type="button" data-pending="Sharing files" className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-3 py-1 font-heading text-sm font-bold text-brand hover:bg-mint">
                  <ShareIcon size={18} /> Share
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
