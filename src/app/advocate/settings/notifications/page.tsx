import type { Metadata } from "next";
import { NotificationCategories, NotificationChannels, NotificationTiming, QuickTips, RecentNotifications } from "@/components/dashboard/settings";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { NotificationsIcon } from "@/components/icons";
import { getNotifications } from "@/lib/api/notifications";

export const metadata: Metadata = { title: "Notification Preferences — WakeelConnect" };

// Notifications & Communication Preferences (screen 52), a sub-page of Settings (design-variants B2).
export default async function NotificationPreferencesPage() {
  const recent = (await getNotifications()).slice(0, 4);
  return (
    <>
      <PageBanner
        crumb="Notification Preferences"
        parents={[{ label: "Settings", href: "/advocate/settings" }]}
        icon={<NotificationsIcon size={38} />}
        title="Notifications & Communication Preferences"
        subtitle="Choose how you want to receive updates from WakeelConnect."
      />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <NotificationChannels />
            <NotificationCategories />
            <NotificationTiming />
          </div>
          <div className="flex flex-col gap-5">
            <RecentNotifications notifications={recent} />
            <QuickTips />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
