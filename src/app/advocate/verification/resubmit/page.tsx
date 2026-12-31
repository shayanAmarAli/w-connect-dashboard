import type { Metadata } from "next";
import { RejectionNotice } from "@/components/dashboard/kyc";
import { KYC_MAX_MB, KYC_FORMATS, KYC_REJECTION } from "@/components/dashboard/kyc-data";
import { ResubmitForm } from "@/components/dashboard/kyc-upload";
import { NeedHelpCard, PageBanner, TipsCard } from "@/components/dashboard/ui";
import { CloseIcon, DescriptionIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Document Rejection & Resubmission — WakeelConnect" };

// Document Rejection & Resubmission (screen 63), opened from the rejection notification and from a rejected row on
// Verification Status. The standard Need Help card replaces the mockup's robot figure (design-variants C1).
export default function ResubmissionPage() {
  return (
    <>
      <PageBanner
        crumb="Document Rejection"
        parents={[{ label: "Settings", href: "/advocate/settings" }]}
        icon={<CloseIcon size={44} />}
        tone="danger"
        title="Document Rejection & Resubmission"
        subtitle="Your document was not approved. Please follow the reason and upload a corrected file."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_400px]">
        <div className="flex min-w-0 flex-col gap-4">
          <RejectionNotice reason={KYC_REJECTION.reason} at={KYC_REJECTION.at} />
          <ResubmitForm documentKey={KYC_REJECTION.document} instruction={KYC_REJECTION.instruction} />
        </div>
        <div className="flex flex-col gap-5">
          <NeedHelpCard />
          <TipsCard
            title="Quick Info"
            icon={<DescriptionIcon size={26} />}
            tips={["You can resubmit the document with the correct and clear version.", `Make sure the file size is under ${KYC_MAX_MB} MB.`, `Accepted formats: ${KYC_FORMATS}.`]}
          />
        </div>
      </div>
    </>
  );
}
