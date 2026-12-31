import type { Metadata } from "next";
import Link from "next/link";
import { RejectionNotice } from "@/components/dashboard/kyc";
import { KYC_FORMATS, KYC_MAX_MB, KYC_STATE, kycState } from "@/components/dashboard/kyc-data";
import { KycDocumentGrid, KycSubmitPanel } from "@/components/dashboard/kyc-upload";
import { Card, NeedHelpCard, PageBanner, TipsCard } from "@/components/dashboard/ui";
import { ArrowForwardIcon, CloseIcon, DescriptionIcon } from "@/components/icons";
import { getMyLawyerProfile } from "@/lib/api/profile";
import { getApplication, getCurrentPolicy } from "@/lib/api/verification";

export const metadata: Metadata = { title: "Document Rejection & Resubmission — WakeelConnect" };

// Document Rejection & Resubmission (screen 63), opened from the verification notification and from Verification Status
// when the desk returned the application (status "returned", with its reason). The desk returns the whole application,
// so every document can be replaced before submitting again. The standard Need Help card replaces the mockup's robot
// figure (design-variants C1).
export default async function ResubmissionPage() {
  const [application, lawyer, policy] = await Promise.all([getApplication(), getMyLawyerProfile(), getCurrentPolicy()]);
  const returned = application?.status === "returned";
  const rejected = application?.status === "rejected";
  const missing = (application?.documents ?? []).filter((d) => d.requirement === "required" && !d.provided).map((d) => d.label);
  return (
    <>
      <PageBanner
        crumb="Document Rejection"
        parents={[{ label: "Settings", href: "/advocate/settings" }]}
        icon={<CloseIcon size={44} />}
        tone="danger"
        title="Document Rejection & Resubmission"
        subtitle="Your documents need changes. Please follow the reason and upload corrected files."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_400px]">
        <div className="flex min-w-0 flex-col gap-4">
          {returned || rejected ? <RejectionNotice title={returned ? "Changes Requested" : "Application Not Approved"} reason={application?.decisionReason} /> : null}
          {returned && application ? (
            <Card icon={<DescriptionIcon size={28} />} title="Your Documents">
              <KycDocumentGrid documents={application.documents} editable />
              <KycSubmitPanel policy={policy} missing={missing} again />
            </Card>
          ) : (
            <Card icon={<DescriptionIcon size={28} />} title={KYC_STATE[kycState(!!lawyer?.verified, application?.status)].label}>
              <div className="px-5 pt-1 pb-5 text-[15px] text-ink">
                {rejected ? "A rejected application can't be resubmitted here. Contact support if you think this is a mistake." : "Nothing needs resubmitting right now."}
                <Link href="/advocate/verification/status" className="mt-3 flex w-fit items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline">
                  View Verification Status <ArrowForwardIcon size={18} />
                </Link>
              </div>
            </Card>
          )}
        </div>
        <div className="flex flex-col gap-5">
          <NeedHelpCard />
          <TipsCard
            title="Quick Info"
            icon={<DescriptionIcon size={26} />}
            tips={["Replace any document with a clear photo of the whole page.", `Make sure each file is under ${KYC_MAX_MB} MB.`, `Accepted formats: ${KYC_FORMATS}.`]}
          />
        </div>
      </div>
    </>
  );
}
