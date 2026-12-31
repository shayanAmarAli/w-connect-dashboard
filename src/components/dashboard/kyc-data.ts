import { BalanceIcon, GavelIcon, IdCardIcon, SchoolIcon } from "../icons";

// KYC documents for the submission flow (screens 61–63). The screens show three moments of Ayesha's verification, on one
// timeline that ends at screen 60 ("Verified On Dec 16, 2025"): the Bar Council Certificate was rejected on Dec 15
// (the mockup says Dec 16, which would land after she was verified), she resubmitted, the set went under review on
// Dec 16 at 10:30 and was verified at 10:45.
// shortcut: all of it is sample data; read the documents and their review state from the lawyer-application API once
// the dashboard has a login.

export type KycDocumentKey = "cnic" | "bar-council" | "licence" | "education";
export type KycReview = "Approved" | "In Review" | "Rejected";

export const KYC_DOCUMENTS: { key: KycDocumentKey; label: string; hint: string; icon: typeof IdCardIcon; maxFiles: number }[] = [
  { key: "cnic", label: "CNIC / National ID", hint: "Upload front and back of your CNIC.", icon: IdCardIcon, maxFiles: 2 },
  { key: "bar-council", label: "Bar Council Certificate", hint: "Upload your Bar Council Registration Certificate.", icon: BalanceIcon, maxFiles: 1 },
  { key: "licence", label: "Advocate Licence", hint: "Upload your valid Advocate Licence.", icon: GavelIcon, maxFiles: 1 },
  { key: "education", label: "Educational Credentials", hint: "Upload your degree or relevant documents.", icon: SchoolIcon, maxFiles: 1 },
];

export const findKycDocument = (key: KycDocumentKey) => KYC_DOCUMENTS.find((d) => d.key === key)!;

// Screen 62: the review state after the Dec 16 submission.
export const KYC_SUBMITTED_AT = "Dec 16, 2025 • 10:30 AM";
export const KYC_REVIEW: Record<KycDocumentKey, KycReview> = {
  cnic: "Approved",
  "bar-council": "Approved",
  licence: "Approved",
  education: "In Review",
};

// Screen 63: the earlier rejection.
export const KYC_REJECTION = {
  document: "bar-council" as KycDocumentKey,
  reason: "Image is unclear and details are not readable.",
  instruction: "Please upload a clear and valid certificate.",
  at: "Dec 15, 2025 • 11:20 AM",
};

export const KYC_FORMATS = "PDF, JPG, PNG";
export const KYC_ACCEPT = ".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png";
export const KYC_MAX_MB = 5;

/** Why a chosen file can't be submitted, or null. A convenience only: the backend must check type and size again. */
export function kycFileProblem(file: File): string | null {
  if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) return `${file.name} isn't a PDF, JPG or PNG file.`;
  if (file.size > KYC_MAX_MB * 1024 * 1024) return `${file.name} is larger than ${KYC_MAX_MB} MB.`;
  return null;
}

export const formatFileSize = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);
