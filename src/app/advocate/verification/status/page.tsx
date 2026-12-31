import type { Metadata } from "next";
import { KycReviewCard, WhatHappensNext } from "@/components/dashboard/kyc";
import { KYC_REVIEW, KYC_SUBMITTED_AT } from "@/components/dashboard/kyc-data";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { VerifiedUserIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Verification Status — WakeelConnect" };

// Verification Status (screen 62), opened from Account Verification's "View All Documents" and from Resubmission. The
// standard Need Help card stands in for the mockup's (design-variants C1).
export default function VerificationStatusPage() {
  return (
    <>
      <PageBanner
        crumb="Verification Status"
        parents={[{ label: "Settings", href: "/advocate/settings" }]}
        icon={<VerifiedUserIcon size={38} />}
        title="Verification Status"
        subtitle="Track your KYC verification progress and view details."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_400px]">
        <KycReviewCard review={KYC_REVIEW} submittedAt={KYC_SUBMITTED_AT} />
        <div className="flex flex-col gap-5">
          <WhatHappensNext />
          <NeedHelpCard />
        </div>
      </div>
    </>
  );
}
