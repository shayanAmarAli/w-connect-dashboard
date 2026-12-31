import type { Metadata } from "next";
import { type Notification, NotificationCenter, type NotificationIcon, type NotificationTab } from "@/components/dashboard/notifications";
import { PageBanner } from "@/components/dashboard/ui";
import { NotificationsIcon } from "@/components/icons";
import { formatDate, formatTime } from "@/lib/format";
import { dashboardLink, getNotifications, type NotificationKind } from "@/lib/api/notifications";

export const metadata: Metadata = { title: "Notifications — WakeelConnect" };

// Bookings land under Requests (the screen's consultation tab), case activity under Messages, the rest under Updates.
const TAB: Partial<Record<NotificationKind, NotificationTab>> = { consultation: "requests", reminder: "requests", matter: "messages" };
const ICON: Partial<Record<NotificationKind, NotificationIcon>> = {
  consultation: "calendar", reminder: "calendar", matter: "chat", review: "star", verification: "check", payment: "wallet",
};

// Notifications (screen 47): filterable list with the selected notification's details beside it.
export default async function NotificationsPage() {
  const notifications: Notification[] = (await getNotifications()).map((n) => ({
    id: n.id,
    tab: TAB[n.kind as NotificationKind] ?? "updates",
    icon: ICON[n.kind as NotificationKind] ?? "document",
    title: n.title,
    text: n.body,
    at: `${formatDate(n.createdAt)} · ${formatTime(n.createdAt)}`,
    unread: !n.read,
    link: dashboardLink("advocate", n.href),
  }));
  return (
    <>
      <PageBanner crumb="Notifications" icon={<NotificationsIcon size={38} />} title="Notifications" subtitle="Stay updated with the latest activities and alerts." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <NotificationCenter notifications={notifications} />
      </div>
    </>
  );
}
