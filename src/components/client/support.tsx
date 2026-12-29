"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  AttachFileIcon,
  BalanceIcon,
  BlockIcon,
  BoltIcon,
  CalendarMonthIcon,
  CallIcon,
  ChatIcon,
  CheckIcon,
  DescriptionIcon,
  EditIcon,
  ExpandMoreIcon,
  ForumIcon,
  HeadsetMicIcon,
  HelpIcon,
  InfoIcon,
  ListAltIcon,
  MailIcon,
  MenuBookIcon,
  RefreshIcon,
  ScheduleIcon,
  SellIcon,
  SendIcon,
  StarIcon,
  UploadIcon,
  VerifiedUserIcon,
} from "../icons";
import { Avatar, Card, Chip } from "../dashboard/ui";
import { CLIENT_USER, TICKETS } from "./client-data";
import { FAQS, SUPPORT_EMAIL, SUPPORT_PHONE, TICKET_CATEGORIES, TICKET_FORM_FAQ_IDS } from "./support-data";
import { field } from "./settings";

// Help & Support (21), Submit a Support Ticket (28) and Support Ticket Details (29). Client-side only: the FAQ accordion is
// native <details>, the ticket form validates and reviews in the page, and nothing is sent anywhere yet.

type Ticket = (typeof TICKETS)[number];

const outline = "inline-flex items-center justify-center gap-1.5 rounded-full border-[1.5px] border-brand px-5 py-2 font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-mint";
const primary = "inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 font-heading text-sm font-bold whitespace-nowrap text-white hover:bg-brand-deep";

// ——— Help & Support (21) ———

const CHANNELS = [
  { title: "Browse FAQs", text: "Find quick answers to common questions.", icon: <MenuBookIcon size={34} />, href: "#faqs", cta: <>View FAQs <ArrowForwardIcon size={18} /></> },
  { title: "Contact Support", text: "Talk to our support team for help.", icon: <ForumIcon size={34} />, href: "/client/support/new", cta: <>Chat Now <ChatIcon size={18} /></> },
  { title: "Send an Email", text: "Drop us a message anytime.", icon: <MailIcon size={34} />, href: `mailto:${SUPPORT_EMAIL}`, cta: <>Send Email <ArrowForwardIcon size={18} /></> },
  { title: "Call Us", text: "Speak with our support team during office hours.", icon: <CallIcon size={34} />, href: SUPPORT_PHONE.href, cta: <><CallIcon size={18} /> {SUPPORT_PHONE.label}</> },
];

export function SupportChannels() {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {CHANNELS.map((c) => (
        <li key={c.title} className="flex flex-col items-center rounded-2xl border border-line bg-white p-5 text-center shadow-soft">
          <span className="flex size-[72px] items-center justify-center rounded-full bg-mint-strong text-brand">{c.icon}</span>
          <h2 className="mt-3 font-heading text-lg font-bold text-navy">{c.title}</h2>
          <p className="mt-1 mb-4 text-[15px] text-ink">{c.text}</p>
          {/* Plain <a>: hash, mailto: and tel: links, plus one in-app route that needs no prefetch. */}
          <a href={c.href} className={`${outline} mt-auto`}>{c.cta}</a>
        </li>
      ))}
    </ul>
  );
}

export function FaqList({ ids }: { ids?: string[] }) {
  const faqs = ids ? FAQS.filter((f) => ids.includes(f.id)) : FAQS;
  return (
    <ul className="px-5 pb-3">
      {faqs.map((f) => (
        <li key={f.id} className="border-b border-line last:border-0">
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center gap-3 py-3.5 font-heading text-[15px] font-bold text-navy hover:text-brand [&::-webkit-details-marker]:hidden">
              <f.icon size={22} className="shrink-0 text-brand" />
              <span className="min-w-0 flex-1">{f.q}</span>
              <ExpandMoreIcon size={24} className="shrink-0 text-ink transition-transform group-open:rotate-180" />
            </summary>
            <p className="pb-4 pl-[34px] text-[15px] text-body">{f.a}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}

export function FaqCard({ ids, icon = <HelpIcon size={26} /> }: { ids?: string[]; icon?: React.ReactNode }) {
  return (
    <div id="faqs" className="scroll-mt-4">
      <Card icon={icon} title="Frequently Asked Questions">
        <FaqList ids={ids} />
      </Card>
    </div>
  );
}

export function TicketFormFaqs() {
  return <FaqCard ids={TICKET_FORM_FAQ_IDS} icon={<MenuBookIcon size={26} />} />;
}

export function MyTickets() {
  return (
    <Card icon={<VerifiedUserIcon size={26} />} title="My Support Tickets">
      {TICKETS.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-muted">You have no support tickets.</p>
      ) : (
        <ul className="px-5 pb-2">
          {TICKETS.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center gap-3 border-b border-line py-3 last:border-0">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-mint text-brand"><HeadsetMicIcon size={26} /></span>
              <span className="min-w-0 flex-1">
                <Link href={`/client/support/tickets/${t.id}`} className="block font-heading text-[15px] font-bold text-navy hover:text-brand hover:underline">#{t.id}</Link>
                <span className="block text-sm text-ink">{t.subject}</span>
                <span className="flex items-center gap-1.5 text-[13px] text-body"><ScheduleIcon size={15} className="text-muted" />{t.created}</span>
              </span>
              <Chip tone="blue">{t.status}</Chip>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// The standard Need Help card sits next to this (design-variants C1); this adds the mockup's chat button, which opens a ticket.
export function ChatWithSupport() {
  return (
    <Link href="/client/support/new" className={`${primary} w-full`}>
      Chat with Support <ArrowForwardIcon size={18} />
    </Link>
  );
}

export function TrustStrip() {
  return (
    <section className="relative grid gap-4 overflow-hidden rounded-2xl border border-line bg-linear-to-r from-mint to-[#f4faf6] px-5 py-4 md:grid-cols-2 md:divide-x md:divide-line">
      {[
        { title: "Your Trust, Our Priority", text: "We are committed to protecting your data and providing reliable support." },
        { title: "Secure & Confidential", text: "Your information is always safe with us." },
      ].map((t) => (
        <div key={t.title} className="relative flex items-center gap-3 md:px-4 md:first:pl-0">
          <VerifiedUserIcon size={40} className="shrink-0 text-brand" />
          <div>
            <h2 className="font-heading text-[17px] font-bold text-navy">{t.title}</h2>
            <p className="text-sm text-ink">{t.text}</p>
          </div>
        </div>
      ))}
      <BalanceIcon size={64} className="pointer-events-none absolute top-1/2 right-4 hidden -translate-y-1/2 text-brand/10 lg:block" />
    </section>
  );
}

// ——— Submit a Support Ticket (28) ———

const STEPS = ["Describe Issue", "Review & Submit"];
const MAX_DESCRIPTION = 1000;

function Stepper({ step }: { step: 1 | 2 }) {
  return (
    <ol aria-label="Ticket steps" className="grid grid-cols-2 gap-1 rounded-2xl bg-[#f1f5f3] p-1.5">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const current = n === step;
        return (
          <li
            key={label}
            aria-current={current ? "step" : undefined}
            className={`flex items-center justify-center gap-2.5 rounded-xl px-3 py-2.5 text-center text-sm font-semibold sm:text-[15px] ${current ? "bg-brand text-white" : "text-ink"}`}
          >
            <span className={`flex size-7 shrink-0 items-center justify-center rounded-full font-heading text-sm font-bold ${current ? "bg-white text-brand" : n < step ? "bg-brand text-white" : "border-2 border-[#9fb1a7] text-navy"}`}>
              {n < step ? <CheckIcon size={18} /> : n}
            </span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}

function FieldRow({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 sm:gap-4">
      <span className="mt-0.5 shrink-0 text-brand">{icon}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function Label({ htmlFor, children, required }: { htmlFor: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block font-heading text-[15px] font-bold text-navy">
      {children}
      {required && <span aria-hidden className="text-[#c62828]"> *</span>}
    </label>
  );
}

export function TicketForm() {
  const [step, setStep] = useState<1 | 2>(1);
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [files, setFiles] = useState<string[]>([]);
  const [error, setError] = useState("");

  function reset() {
    setCategory("");
    setSubject("");
    setDescription("");
    setFiles([]);
    setError("");
  }

  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-4 shadow-soft sm:p-5">
      <Stepper step={step} />

      {/* Hidden rather than unmounted on step 2, so Back keeps the chosen files. The browser checks the required fields
          on Continue; whitespace-only answers are caught here. */}
      <form
        hidden={step === 2}
        onReset={reset}
        onSubmit={(e) => {
          e.preventDefault();
          if (!subject.trim() || !description.trim()) return setError("Please enter a subject and a description.");
          setError("");
          setStep(2);
        }}
        className="flex flex-col gap-5"
      >
        <FieldRow icon={<ListAltIcon size={26} />}>
          <Label htmlFor="ticket-category" required>Ticket Category</Label>
          <select id="ticket-category" required value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
            <option value="" disabled>Select a Category</option>
            {TICKET_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </FieldRow>
        <FieldRow icon={<EditIcon size={26} />}>
          <Label htmlFor="ticket-subject" required>Subject</Label>
          <input id="ticket-subject" required maxLength={120} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Enter a short subject" className={field} />
        </FieldRow>
        <FieldRow icon={<ChatIcon size={26} />}>
          <Label htmlFor="ticket-description" required>Description</Label>
          <textarea
            id="ticket-description"
            required
            rows={4}
            maxLength={MAX_DESCRIPTION}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Please describe your issue in detail..."
            aria-describedby="ticket-description-count"
            className={`${field} resize-y`}
          />
          <p id="ticket-description-count" className="mt-1 text-right text-[13px] text-body">{description.length} / {MAX_DESCRIPTION}</p>
        </FieldRow>
        <FieldRow icon={<AttachFileIcon size={26} />}>
          <Label htmlFor="ticket-files">Attach Files (Optional)</Label>
          {/* The transparent file input covers the dropzone, so click and drag-and-drop both work natively. */}
          <div className="relative flex flex-col items-center rounded-xl border-2 border-dashed border-line bg-[#f7faf8] px-4 py-5 text-center focus-within:border-brand hover:border-brand">
            <UploadIcon size={36} className="text-brand" />
            <p className="mt-1 text-[15px] text-ink">Drag &amp; drop files here or click to upload</p>
            <p className="mt-0.5 text-[13px] text-body">Supported: PDF, DOC, DOCX, JPG, PNG (Max 10 MB)</p>
            <input
              id="ticket-files"
              type="file"
              multiple
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
              onChange={(e) => setFiles(Array.from(e.target.files ?? [], (f) => f.name))}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </div>
          {files.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm text-ink">
              {files.map((f) => <li key={f} className="flex items-center gap-2"><DescriptionIcon size={18} className="shrink-0 text-brand" /><span className="min-w-0 truncate">{f}</span></li>)}
            </ul>
          )}
        </FieldRow>
        {error && <p role="alert" className="text-sm font-medium text-[#c62828]">{error}</p>}
        <div className="flex flex-wrap justify-between gap-3">
          <button type="reset" className={outline}><RefreshIcon size={18} /> Reset</button>
          <button type="submit" className={primary}>Continue <ArrowForwardIcon size={18} /></button>
        </div>
      </form>

      {step === 2 && (
        <div className="flex flex-col gap-5">
          <h2 className="font-heading text-lg font-bold text-navy">Review your ticket</h2>
          <dl className="divide-y divide-line rounded-xl border border-line px-4 text-[15px]">
            {[
              { label: "Category", value: category },
              { label: "Subject", value: subject.trim() },
              { label: "Description", value: description.trim() },
              { label: "Attachments", value: files.length ? files.join(", ") : "None" },
            ].map((r) => (
              <div key={r.label} className="grid gap-1 py-3 sm:grid-cols-[140px_1fr] sm:gap-4">
                <dt className="font-semibold text-ink">{r.label}</dt>
                <dd className="break-words whitespace-pre-line text-navy">{r.value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-wrap justify-between gap-3">
            <button type="button" onClick={() => setStep(1)} className={outline}><ArrowBackIcon size={18} /> Back</button>
            {/* shortcut: tickets are not sent (no support backend, data-pending); submit here and show the new ticket only after
                it is created. */}
            <button type="button" data-pending="Submitting tickets" className={primary}><SendIcon size={18} className="-rotate-[25deg]" /> Submit Ticket <ArrowForwardIcon size={18} /></button>
          </div>
        </div>
      )}
    </section>
  );
}

// ——— Support Ticket Details (29) ———

function StatusChip({ status }: { status: Ticket["status"] }) {
  return <Chip tone="blue" icon={<span aria-hidden className="size-2 rounded-full bg-current" />}>{status}</Chip>;
}

export function TicketThread({ ticket: t }: { ticket: Ticket }) {
  return (
    <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <header className="flex flex-wrap items-center gap-4 border-b border-line px-4 py-4 sm:px-5">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-mint text-brand"><HeadsetMicIcon size={30} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-xl font-extrabold text-navy">#{t.id}</h2>
          <p className="text-[15px] text-ink">{t.subject}</p>
        </div>
        <StatusChip status={t.status} />
        <p className="flex items-center gap-2 text-sm text-ink"><CalendarMonthIcon size={20} className="text-brand" />{t.created}</p>
      </header>

      <ol className="flex flex-col gap-4 px-4 py-5 sm:px-5">
        {t.messages.map((m) => {
          const client = m.from === "client";
          return (
            <li key={m.at + m.text} className="flex items-start gap-3">
              {client ? (
                <Avatar name={CLIENT_USER.name} photo={CLIENT_USER.photo} size={52} />
              ) : (
                <span className="flex size-[52px] shrink-0 items-center justify-center rounded-full bg-mint text-brand"><HeadsetMicIcon size={28} /></span>
              )}
              <div className={`min-w-0 flex-1 rounded-2xl px-4 py-3 ${client ? "bg-[#dff1e6]" : "bg-[#f0f2f4]"}`}>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-heading text-[15px] font-bold text-navy">{client ? CLIENT_USER.name : "WakeelConnect Support"}</span>
                  {client ? <span className="text-[13px] text-body">({CLIENT_USER.role})</span> : <Chip tone="green">Support Team</Chip>}
                  <span className="ml-auto text-[13px] text-body">{m.at}</span>
                </p>
                <p className="mt-1 text-[15px] text-ink">{m.text}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {/* shortcut: replies and attachments need the support API (data-pending); wire the composer to it. */}
      <div className="flex gap-2 border-t border-line px-4 py-4 sm:px-5">
        <div className="relative min-w-0 flex-1">
          <button type="button" aria-label="Attach a file" data-pending="Attachments" className="absolute top-1/2 left-2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-body hover:text-brand">
            <AttachFileIcon size={20} />
          </button>
          <label htmlFor="ticket-reply" className="sr-only">Reply to ticket #{t.id}</label>
          <input id="ticket-reply" placeholder="Add a reply or upload more information..." className={`${field} pl-12`} />
        </div>
        <button type="button" data-pending="Sending replies" className={`${primary} shrink-0 rounded-xl`}>
          <SendIcon size={18} className="-rotate-[25deg]" /> <span className="hidden sm:inline">Send Reply</span><span className="sr-only sm:hidden">Send reply</span>
        </button>
      </div>
    </section>
  );
}

export function TicketSummary({ ticket: t }: { ticket: Ticket }) {
  const rows = [
    { label: "Category", value: t.category, icon: <SellIcon size={22} /> },
    { label: "Subject", value: t.subject, icon: <DescriptionIcon size={22} /> },
    { label: "Created On", value: t.created, icon: <CalendarMonthIcon size={22} /> },
    { label: "Status", value: <StatusChip status={t.status} />, icon: <ScheduleIcon size={22} /> },
    { label: "Priority", value: <Chip tone="green">{t.priority}</Chip>, icon: <StarIcon size={22} /> },
  ];
  return (
    <Card icon={<InfoIcon size={26} />} title="Ticket Summary">
      <dl className="px-5 pb-3 text-[15px]">
        {rows.map((r) => (
          <div key={r.label} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line py-2.5 last:border-0">
            <dt className="flex w-32 items-center gap-2.5 text-ink"><span className="text-brand">{r.icon}</span>{r.label}:</dt>
            <dd className="min-w-0 flex-1 text-navy">{r.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

// Tiles like the shared QuickActions (design-variants C8), but two of them are buttons, which QuickActions doesn't take.
export function TicketQuickActions() {
  const tile = "flex h-full w-full flex-col items-center gap-1.5 rounded-xl border border-line bg-[#f7faf8] px-1.5 py-3 text-center text-[13px] leading-tight break-words text-ink hover:border-brand hover:bg-mint";
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-soft">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-navy">
        <BoltIcon size={22} className="text-brand" /> Quick Actions
      </h2>
      <ul className="mt-3 grid grid-cols-3 gap-2.5">
        {/* shortcut: upload and cancel need the support API (cancel also needs a confirm step), so they carry data-pending;
            wire them to it. */}
        <li><button type="button" data-pending="Uploads" className={tile}><UploadIcon size={26} className="text-brand" />Upload Additional File</button></li>
        <li><Link href="/client/documents" className={tile}><DescriptionIcon size={26} className="text-brand" />View Related Document</Link></li>
        <li><button type="button" data-pending="Cancelling tickets" className={tile}><BlockIcon size={26} className="text-[#c62828]" />Cancel Ticket</button></li>
      </ul>
    </section>
  );
}
