import type { Metadata } from "next";
import { ClientNotificationCenter, NotificationPreferencesLink } from "@/components/client/notifications";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { NotificationsIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Notifications — WakeelConnect" };

// Notifications (screen 22): filterable list; the selected notification's details, the preferences link and help in the
// right rail.
export default function NotificationsPage() {
  return (
    <>
      <PageBanner crumb="Notifications" icon={<NotificationsIcon size={38} />} title="Notifications" subtitle="Stay updated with the latest activities and important alerts." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <ClientNotificationCenter>
          <NotificationPreferencesLink />
          <NeedHelpCard />
        </ClientNotificationCenter>
      </div>
    </>
  );
}
