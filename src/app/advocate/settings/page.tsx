import type { Metadata } from "next";
import { AboutCard, AccountPreferences, NotificationsCard, PrivacyData, SecuritySettings } from "@/components/dashboard/settings";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { SettingsIcon } from "@/components/icons";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Settings — WakeelConnect" };

// Settings (screen 40): two columns of cards. The standard Need Help card replaces the mockup's Help & Support card (design-
// variants C1); the Notifications card links to the full preferences page (B2).
export default async function SettingsPage() {
  const user = await requireUser("lawyer");
  const account = { name: user.name ?? "", email: user.email ?? "", mobile: user.mobile ?? "", emailVerified: user.emailVerified !== false };
  return (
    <>
      <PageBanner crumb="Settings" icon={<SettingsIcon size={38} />} title="Settings" subtitle="Manage your account preferences and security." />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-2">
        <AccountPreferences account={account} />
        <SecuritySettings />
        <NotificationsCard />
        <PrivacyData />
        <NeedHelpCard />
        <AboutCard />
      </div>
    </>
  );
}
