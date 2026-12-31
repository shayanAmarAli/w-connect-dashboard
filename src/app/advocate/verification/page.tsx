import type { Metadata } from "next";
import { kycState } from "@/components/dashboard/kyc-data";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { KycDetails, UpdateInfo, VerificationBenefits, VerificationHistory, VerificationStatus, VerifiedDocuments } from "@/components/dashboard/verification";
import { VerifiedUserIcon } from "@/components/icons";
import { formatDate, formatDateTime } from "@/lib/format";
import { getMyLawyerProfile } from "@/lib/api/profile";
import { getApplication } from "@/lib/api/verification";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Account Verification — WakeelConnect" };

// Account Verification & KYC (screen 60), with the standard banner photo (design-variants C7) and Need Help card (C1).
export default async function VerificationPage() {
  const [user, lawyer, application] = await Promise.all([requireUser("lawyer"), getMyLawyerProfile(), getApplication()]);
  const state = kycState(!!lawyer?.verified, application?.status);
  const verified = state === "verified" || state === "approved";
  const person = {
    name: user.name || application?.fullName || "Advocate",
    mobile: user.mobile,
    email: user.email,
    photoUrl: lawyer?.photoUrl ?? user.photoUrl,
    city: lawyer?.city ?? application?.city,
    barCouncil: lawyer?.barCouncil ?? application?.barCouncil,
    years: lawyer?.years,
  };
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
            <VerificationStatus state={state} submittedAt={application?.submittedAt ? formatDate(application.submittedAt) : undefined} />
            <KycDetails person={person} verified={verified} />
            <VerifiedDocuments documents={application?.documents.filter((d) => d.provided) ?? null} verified={verified} />
            <VerificationHistory state={state} reason={application?.decisionReason} submittedAt={application?.submittedAt ? formatDateTime(application.submittedAt) : undefined} />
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
