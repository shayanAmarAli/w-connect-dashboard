import type { Metadata } from "next";
import { type ClientNotification, type ClientNotificationIcon, ClientNotificationCenter, type ClientNotificationTab, NotificationPreferencesLink } from "@/components/client/notifications";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { NotificationsIcon } from "@/components/icons";
import { formatDate, formatTime } from "@/lib/format";
import { dashboardLink, getNotifications, type NotificationKind } from "@/lib/api/notifications";

export const metadata: Metadata = { title: "Notifications — WakeelConnect" };

// Bookings, reminders and money are Important, case activity is Messages, the rest Updates.
const TAB: Partial<Record<NotificationKind, ClientNotificationTab>> = { consultation: "important", reminder: "important", payment: "important", matter: "messages" };
const ICON: Partial<Record<NotificationKind, ClientNotificationIcon>> = {
  consultation: "calendar", reminder: "calendar", matter: "chat", payment: "receipt", order: "receipt", verification: "check", blog: "document",
};

// Notifications (screen 22): filterable list; the selected notification's details, the preferences link and help in the
// right rail.
export default async function NotificationsPage() {
  const notifications: ClientNotification[] = (await getNotifications()).map((n) => ({
    id: n.id,
    tab: TAB[n.kind as NotificationKind] ?? "updates",
    icon: ICON[n.kind as NotificationKind] ?? "info",
    title: n.title,
    text: n.body,
    at: `${formatDate(n.createdAt)} · ${formatTime(n.createdAt)}`,
    unread: !n.read,
    link: dashboardLink("client", n.href),
  }));
  return (
    <>
      <PageBanner crumb="Notifications" icon={<NotificationsIcon size={38} />} title="Notifications" subtitle="Stay updated with the latest activities and important alerts." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <ClientNotificationCenter notifications={notifications}>
          <NotificationPreferencesLink />
          <NeedHelpCard />
        </ClientNotificationCenter>
      </div>
    </>
  );
}
