import type { Metadata } from "next";
import { AccountActivity, ChangePassword, NotificationsLink, SecurityProfile, SecurityScore, TwoFactor } from "@/components/client/security";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { SecurityIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Account Security — WakeelConnect" };

// Account Security (screen 27, design-variants B3). The notification switches are replaced by a link to Profile Settings (B4).
export default function AccountSecurityPage() {
  return (
    <>
      <PageBanner
        crumb="Account Security"
        parents={[{ label: "Profile Settings", href: "/client/settings" }]}
        icon={<SecurityIcon size={38} />}
        title="Account Security"
        subtitle="Keep your account safe and up to date."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_420px]">
        <div className="flex min-w-0 flex-col gap-5">
          <SecurityProfile />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ChangePassword />
            <TwoFactor />
          </div>
          <AccountActivity />
        </div>
        <div className="flex flex-col gap-5">
          <SecurityScore />
          <NotificationsLink />
          <NeedHelpCard />
        </div>
      </div>
    </>
  );
}
