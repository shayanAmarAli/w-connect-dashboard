import type { Metadata } from "next";
import { KycSubmissionForm } from "@/components/dashboard/kyc-upload";
import { Card, PageBanner } from "@/components/dashboard/ui";
import { DescriptionIcon, VerifiedUserIcon } from "@/components/icons";

export const metadata: Metadata = { title: "KYC Document Submission — WakeelConnect" };

// KYC Document Submission (screen 61), opened from Account Verification's "Update Information". The form is client-side.
export default function KycSubmissionPage() {
  return (
    <>
      <PageBanner
        crumb="KYC Submission"
        parents={[{ label: "Settings", href: "/advocate/settings" }]}
        icon={<VerifiedUserIcon size={38} />}
        title="KYC Document Submission"
        subtitle="Upload your required documents to complete verification."
      />
      <div className="relative -mt-5 px-5 lg:px-8">
        <Card icon={<DescriptionIcon size={28} />} title="Required Documents">
          <KycSubmissionForm />
        </Card>
      </div>
    </>
  );
}
