import type { Metadata } from "next";
import Link from "next/link";
import { KYC_STATE, kycState } from "@/components/dashboard/kyc-data";
import { KycDetailsForm, KycDocumentGrid, KycSubmitPanel } from "@/components/dashboard/kyc-upload";
import { Card, PageBanner } from "@/components/dashboard/ui";
import { ArrowForwardIcon, DescriptionIcon, PersonIcon, VerifiedUserIcon } from "@/components/icons";
import { getLookups, getMyLawyerProfile } from "@/lib/api/profile";
import { getApplication, getCurrentPolicy } from "@/lib/api/verification";

export const metadata: Metadata = { title: "KYC Document Submission — WakeelConnect" };

// KYC Document Submission (screen 61), opened from Account Verification's "Update Information". The backend needs the
// application's details before it stores any document, so a new applicant fills those in first (not in the mockup).
export default async function KycSubmissionPage() {
  const [application, lawyer, lookups, policy] = await Promise.all([getApplication(), getMyLawyerProfile(), getLookups(), getCurrentPolicy()]);
  const state = kycState(!!lawyer?.verified, application?.status);
  const editable = application ? application.editable : !lawyer?.verified;
  const missing = (application?.documents ?? []).filter((d) => d.requirement === "required" && !d.provided).map((d) => d.label);
  return (
    <>
      <PageBanner
        crumb="KYC Submission"
        parents={[{ label: "Settings", href: "/advocate/settings" }]}
        icon={<VerifiedUserIcon size={38} />}
        title="KYC Document Submission"
        subtitle="Upload your required documents to complete verification."
      />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        {!editable ? (
          <Card icon={<VerifiedUserIcon size={28} />} title={KYC_STATE[state].label}>
            <div className="px-5 pt-1 pb-5 text-[15px] text-ink">
              {state === "verified" || state === "approved"
                ? "Your account is verified, so there's nothing to submit. To change your contact details, edit your profile."
                : "Your application can't be edited right now. Its status is on Verification Status."}
              <Link href={state === "verified" || state === "approved" ? "/advocate/profile" : "/advocate/verification/status"} className="mt-3 flex w-fit items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline">
                {state === "verified" || state === "approved" ? "Go to My Profile" : "View Verification Status"} <ArrowForwardIcon size={18} />
              </Link>
            </div>
          </Card>
        ) : (
          <>
            <Card icon={<PersonIcon size={28} />} title="Your Details">
              <KycDetailsForm
                isNew={!application}
                initial={{
                  fullName: application?.fullName ?? "",
                  cnic: application?.cnic ?? "",
                  city: application?.city ?? "",
                  barCouncil: application?.barCouncil ?? "",
                  enrolmentYear: application?.enrolmentYear ? String(application.enrolmentYear) : "",
                  seniority: application?.seniority ?? "",
                  courtTier: application?.courtTier ?? "",
                  fee: application?.fee != null ? String(application.fee) : "",
                  primarySpecialization: application?.primarySpecialization ?? "",
                }}
                options={{
                  cities: lookups.cities.map((c) => c.name),
                  barCouncils: lookups.barCouncils.map((b) => b.name),
                  courts: lookups.courts.toSorted((a, b) => a.sortOrder - b.sortOrder).map((c) => c.name),
                  specializations: lookups.specializations.map((s) => s.name),
                }}
              />
            </Card>
            <Card icon={<DescriptionIcon size={28} />} title="Required Documents">
              {application ? (
                <>
                  <KycDocumentGrid documents={application.documents} editable />
                  <KycSubmitPanel policy={policy} missing={missing} again={application.status === "returned"} />
                </>
              ) : (
                <p className="px-5 pt-1 pb-5 text-[15px] text-ink">Save your details above first; your document checklist appears here.</p>
              )}
            </Card>
          </>
        )}
      </div>
    </>
  );
}
