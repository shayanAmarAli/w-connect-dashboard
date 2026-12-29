import type { Metadata } from "next";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { KycDetails, UpdateInfo, VerificationBenefits, VerificationHistory, VerificationStatus, VerifiedDocuments } from "@/components/dashboard/verification";
import { VerifiedUserIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Account Verification — WakeelConnect" };

// Account Verification & KYC (screen 60), with the standard banner photo (design-variants C7) and Need Help card (C1).
export default function VerificationPage() {
  return (
    <>
      <PageBanner
        crumb="Account Verification"
        parents={[{ label: "Settings", href: "/advocate/settings" }]}
        icon={<VerifiedUserIcon size={38} />}
        title="Account Verification & KYC"
        subtitle="Complete your verification to unlock all features and build trust on WakeelConnect."
      />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <VerificationStatus />
            <KycDetails />
            <VerifiedDocuments />
            <VerificationHistory />
          </div>
          <div className="flex flex-col gap-5">
            <VerificationBenefits />
            <UpdateInfo />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
