import type { Metadata } from "next";
import { KycReviewCard, WhatHappensNext } from "@/components/dashboard/kyc";
import { kycState } from "@/components/dashboard/kyc-data";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { VerifiedUserIcon } from "@/components/icons";
import { formatDateTime } from "@/lib/format";
import { getMyLawyerProfile } from "@/lib/api/profile";
import { getApplication } from "@/lib/api/verification";

export const metadata: Metadata = { title: "Verification Status — WakeelConnect" };

// Verification Status (screen 62), opened from Account Verification's "View All Documents" and from Resubmission. The
// standard Need Help card stands in for the mockup's (design-variants C1).
export default async function VerificationStatusPage() {
  const [application, lawyer] = await Promise.all([getApplication(), getMyLawyerProfile()]);
  const state = kycState(!!lawyer?.verified, application?.status);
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
        <KycReviewCard state={state} submittedAt={application?.submittedAt ? formatDateTime(application.submittedAt) : undefined} documents={application?.documents ?? []} />
        <div className="flex flex-col gap-5">
          {state === "submitted" && <WhatHappensNext />}
          <NeedHelpCard />
        </div>
      </div>
    </>
  );
}
