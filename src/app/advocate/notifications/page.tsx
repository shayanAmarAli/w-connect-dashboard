import type { Metadata } from "next";
import { NotificationCenter } from "@/components/dashboard/notifications";
import { PageBanner } from "@/components/dashboard/ui";
import { NotificationsIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Notifications — WakeelConnect" };

// Notifications (screen 47): filterable list with the selected notification's details beside it.
export default function NotificationsPage() {
  return (
    <>
      <PageBanner crumb="Notifications" icon={<NotificationsIcon size={38} />} title="Notifications" subtitle="Stay updated with the latest activities and alerts." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <NotificationCenter />
      </div>
    </>
  );
}
