import type { Metadata } from "next";
import { ProfileCard, SettingsQuickActions, SettingsTabs } from "@/components/client/settings";
import { PageBanner } from "@/components/dashboard/ui";
import { SettingsIcon } from "@/components/icons";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Profile Settings — WakeelConnect" };

// Profile Settings (screen 20): profile card beside the tabbed form, Quick Actions tiles below. Password and 2FA live on
// Account Security (27) and the notification switches only in the Notifications tab (design-variants B3, B4).
export default async function ClientSettingsPage() {
  const { name, email, mobile, photoUrl, emailVerified } = await requireUser();
  const user = { name, email, mobile, photoUrl, emailVerified };
  return (
    <>
      <PageBanner crumb="Profile Settings" icon={<SettingsIcon size={38} />} title="Profile Settings" subtitle="Manage your account information and preferences." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid gap-5 xl:grid-cols-[380px_1fr]">
          <ProfileCard user={user} />
          <SettingsTabs user={user} />
        </div>
        <SettingsQuickActions />
      </div>
    </>
  );
}
