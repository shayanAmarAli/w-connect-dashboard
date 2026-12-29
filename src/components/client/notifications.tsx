"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  CalendarMonthIcon,
  ChatIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronRightIcon,
  DescriptionIcon,
  ErrorIcon,
  InfoIcon,
  LocationOnIcon,
  NotificationsIcon,
  PersonIcon,
  ReceiptLongIcon,
  SettingsIcon,
  VideocamIcon,
} from "../icons";
import { dateParts } from "../dashboard/appointments-data";
import { Card, Chip } from "../dashboard/ui";
import { CLIENT_APPOINTMENTS, findAdvocate } from "./client-data";
import { type ClientNotification, type ClientNotificationIcon, type ClientNotificationTab, CLIENT_NOTIFICATIONS } from "./notifications-data";

// Notifications (screen 22; design-variants B10): the advocate's list + detail pane (dashboard/notifications.tsx). The
// detail pane heads the right rail, above the preferences link (B4: the toggles live in Profile Settings) and help.

const ICONS: Record<ClientNotificationIcon, React.ReactNode> = {
  calendar: <CalendarMonthIcon size={26} />,
  chat: <ChatIcon size={26} />,
  check: <CheckCircleIcon size={26} />,
  document: <DescriptionIcon size={26} />,
  receipt: <ReceiptLongIcon size={26} />,
  info: <InfoIcon size={26} />,
};

const TABS: { key: "all" | ClientNotificationTab; label: string; icon: React.ReactNode }[] = [
  { key: "all", label: "All Notifications", icon: <NotificationsIcon size={18} /> },
  { key: "important", label: "Important", icon: <ErrorIcon size={18} /> },
  { key: "messages", label: "Messages", icon: <ChatIcon size={18} /> },
  { key: "updates", label: "Updates", icon: <InfoIcon size={18} /> },
];

const PAGE_SIZE = 6;

export function ClientNotificationCenter({ children }: { children?: React.ReactNode }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("all");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(CLIENT_NOTIFICATIONS[0]?.id ?? null);
  const [allRead, setAllRead] = useState(false);

  const all = allRead ? CLIENT_NOTIFICATIONS.map((n) => ({ ...n, unread: false })) : CLIENT_NOTIFICATIONS;
  const rows = all.filter((n) => tab === "all" || n.tab === tab);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const shown = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const selected = all.find((n) => n.id === selectedId);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
      <section className="min-w-0 self-start overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
          <div role="group" aria-label="Filter notifications" className="flex flex-wrap gap-2">
            {TABS.map((t) => {
              const active = t.key === tab;
              return (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setTab(t.key);
                    setPage(1);
                  }}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${active ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"}`}
                >
                  <span className={`flex ${active ? "" : t.key === "important" ? "text-[#d93636]" : "text-brand"}`}>{t.icon}</span>
                  {t.label} ({CLIENT_NOTIFICATIONS.filter((n) => t.key === "all" || n.tab === t.key).length})
                </button>
              );
            })}
          </div>
          {/* shortcut: Mark All as Read only changes this page (it resets on reload); persist it with the notifications API. */}
          <button type="button" onClick={() => setAllRead(true)} disabled={!all.some((n) => n.unread)} className="ml-auto inline-flex items-center gap-1.5 px-2 py-2 text-sm font-semibold text-brand hover:underline disabled:opacity-50 disabled:hover:no-underline">
            <CheckIcon size={18} /> Mark All as Read
          </button>
        </div>

        {shown.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted">No notifications here yet.</p>
        ) : (
          <ul className="flex flex-col gap-2 p-3">
            {shown.map((n) => {
              const active = n.id === selectedId;
              return (
                <li key={n.id}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedId(n.id)}
                    className={`flex w-full items-center gap-4 rounded-xl border px-3 py-3 text-left ${active ? "border-l-4 border-brand/30 border-l-brand bg-mint" : "border-line hover:border-brand/40"}`}
                  >
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-mint-strong text-brand">{ICONS[n.icon]}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-heading text-[15px] font-bold text-navy">{n.title}</span>
                      <span className="mt-0.5 block text-sm text-body">{n.text}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-[13px] text-body">
                      <span className="hidden sm:inline">{n.at.split(",")[0]}</span>
                      {n.unread && <span className="hidden sm:inline"><Chip tone="green">New</Chip></span>}
                      <span className={`size-2.5 rounded-full ${n.unread ? "bg-[#2563c9]" : "bg-[#14894a]"}`} />
                      <span className="sr-only">{n.unread ? "Unread" : "Read"}</span>
                      <ChevronRightIcon size={22} className="text-ink" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
          <p className="text-sm text-ink">
            {rows.length === 0 ? "No notifications" : `Showing ${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + shown.length} of ${rows.length} notifications`}
          </p>
          <nav aria-label="Notification pages" className="flex items-center gap-2">
            <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)} className="flex size-9 items-center justify-center rounded-full border border-line text-ink hover:border-brand disabled:opacity-40">
              <ArrowBackIcon size={18} />
            </button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                aria-current={p === page ? "page" : undefined}
                onClick={() => setPage(p)}
                className={`flex size-9 items-center justify-center rounded-full border font-heading text-sm font-bold ${p === page ? "border-brand bg-brand text-white" : "border-line text-ink hover:border-brand"}`}
              >
                {p}
              </button>
            ))}
            <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => setPage(page + 1)} className="flex size-9 items-center justify-center rounded-full border border-line text-ink hover:border-brand disabled:opacity-40">
              <ArrowForwardIcon size={18} />
            </button>
          </nav>
        </div>
      </section>

      <div className="flex flex-col gap-5">
        <NotificationDetails n={selected} onBack={() => setSelectedId(null)} />
        {children}
      </div>
    </div>
  );
}

function NotificationDetails({ n, onBack }: { n?: ClientNotification; onBack: () => void }) {
  const a = n?.appointmentId ? CLIENT_APPOINTMENTS.find((x) => x.id === n.appointmentId) : undefined;
  return (
    <section aria-live="polite" className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <header className="flex items-center justify-between gap-3 bg-linear-to-r from-[#f1f8f4] to-white px-5 py-3.5">
        <h2 className="flex items-center gap-3 font-heading text-lg font-bold text-navy">
          <NotificationsIcon size={26} className="text-brand" /> Notification Details
        </h2>
        {n && (
          <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold text-navy hover:bg-mint">
            <ArrowBackIcon size={18} className="text-brand" /> Back
          </button>
        )}
      </header>

      {!n ? (
        <p className="px-5 py-10 text-center text-sm text-muted">Select a notification to see its details.</p>
      ) : (
        <div className="flex flex-col gap-4 px-5 pt-2 pb-5">
          <div className="flex items-center gap-4 border-b border-line pb-4">
            <span className="flex size-[76px] shrink-0 items-center justify-center rounded-full bg-mint-strong text-brand [&_svg]:size-9">{ICONS[n.icon]}</span>
            <div className="min-w-0">
              <h3 className="font-heading text-xl font-bold text-navy">{n.title}</h3>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-[15px] text-ink">
                {n.at}
                {n.unread && <Chip tone="green">New</Chip>}
              </p>
            </div>
          </div>
          <p className="text-[15px] text-ink">{n.text}</p>

          {a && (
            <div className="overflow-hidden rounded-xl border border-line">
              <h4 className="flex items-center gap-2 bg-[#f1f8f4] px-4 py-2.5 font-heading font-bold text-navy">
                <CalendarMonthIcon size={22} className="text-brand" /> Appointment Details
              </h4>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 px-4 py-3 text-[15px] text-ink">
                <dt>Date &amp; Time:</dt>
                <dd>{dateParts(a.date).long} • {a.start} (PKT)</dd>
                <dt>Consultation Type:</dt>
                <dd className="flex items-center gap-2">{a.mode === "Video Call" ? <VideocamIcon size={20} className="text-brand" /> : <LocationOnIcon size={20} className="text-brand" />} {a.mode}</dd>
                <dt>Advocate:</dt>
                <dd className="flex items-center gap-2"><PersonIcon size={20} className="text-brand" /> {findAdvocate(a.advocateId)?.name}</dd>
              </dl>
            </div>
          )}

          {n.link && (
            <Link href={n.link.href} className="inline-flex items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-brand px-4 py-2.5 font-heading text-sm font-bold text-navy hover:bg-mint">
              {n.link.label} <ArrowForwardIcon size={18} className="text-brand" />
            </Link>
          )}
        </div>
      )}
    </section>
  );
}

// Decision B4: no toggles here, only the way to Profile Settings → Notifications.
export function NotificationPreferencesLink() {
  return (
    <Card icon={<SettingsIcon size={26} />} title="Notification Preferences">
      <div className="px-5 pt-1 pb-5">
        <p className="text-[15px] text-ink">Choose what kind of notifications you want to receive.</p>
        <Link href="/client/settings" className="mt-3 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-5 py-2 font-heading text-sm font-bold text-brand hover:bg-mint">
          Manage notification preferences <ArrowForwardIcon size={18} />
        </Link>
      </div>
    </Card>
  );
}
