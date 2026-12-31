import { AccountBalanceIcon, BalanceIcon, DescriptionIcon, IdCardIcon, PersonIcon, ReceiptLongIcon, SchoolIcon } from "../icons";

// Verification (screens 60–63) shared by the server and client parts. The documents come from the application's
// checklist (GET /applications/me); this file only adds icons, labels for its statuses and the upload rules.

export type KycState = "none" | "draft" | "submitted" | "returned" | "approved" | "rejected" | "verified";

/** Overall state: a live verified profile wins (advocates onboarded by the desk have no application), else the application's. */
export const kycState = (verified: boolean, status?: Exclude<KycState, "none" | "verified">): KycState => (verified ? "verified" : (status ?? "none"));

export const KYC_STATE: Record<KycState, { label: string; text: string; tone: "green" | "blue" | "amber" | "red" }> = {
  none: { label: "Not Started", text: "Add your details and documents to get verified.", tone: "amber" },
  draft: { label: "In Progress", text: "Finish your details and documents, then submit for review.", tone: "amber" },
  submitted: { label: "Under Review", text: "We'll notify you once the verification is complete.", tone: "blue" },
  returned: { label: "Changes Requested", text: "The verification team asked for changes. Update your documents and submit again.", tone: "red" },
  rejected: { label: "Not Approved", text: "Your application was not approved.", tone: "red" },
  approved: { label: "Verified", text: "Your account is fully verified.", tone: "green" },
  verified: { label: "Verified", text: "Your account is fully verified.", tone: "green" },
};

const ICONS: Record<string, typeof IdCardIcon> = {
  "cnic-front": IdCardIcon,
  "cnic-back": IdCardIcon,
  photo: PersonIcon,
  degree: SchoolIcon,
  enrolment: BalanceIcon,
  bank: AccountBalanceIcon,
  ntn: ReceiptLongIcon,
};
/** A document's icon, by checklist key. */
export function KycIcon({ docKey, size, className }: { docKey: string; size: number; className?: string }) {
  const Icon = ICONS[docKey] ?? DescriptionIcon;
  return <Icon size={size} className={className} />;
}

export const KYC_REQUIREMENT: Record<string, string> = { required: "Required", if_applicable: "If applicable", optional: "Optional" };

// The backend's rule for verification documents: photos only, 10 MB each.
export const KYC_FORMATS = "JPG, PNG, WebP or HEIC photos";
export const KYC_ACCEPT = ".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif";
export const KYC_MAX_MB = 10;

/** Why a chosen file can't be uploaded, or null. Checked again on the server and by the backend. */
export function kycFileProblem(file: { name: string; size: number }): string | null {
  if (!/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) return `${file.name} isn't a JPG, PNG, WebP or HEIC photo.`;
  if (file.size === 0) return `${file.name} is empty.`;
  if (file.size > KYC_MAX_MB * 1024 * 1024) return `${file.name} is larger than ${KYC_MAX_MB} MB.`;
  return null;
}

/** The content type the backend needs, from the extension (some browsers send HEIC with an empty type). */
export function kycContentType(name: string): string | null {
  const ext = /\.([a-z]+)$/i.exec(name)?.[1].toLowerCase();
  return ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "png" || ext === "webp" || ext === "heic" || ext === "heif" ? `image/${ext}` : null;
}

// The seniority labels the backend accepts (LawyerLevel).
export const SENIORITY = ["Junior Associate", "Associate Lawyer", "Senior Associate", "Senior Advocate", "Partner / Principal Lawyer", "Legal Consultant (Specialist)", "In-House Counsel (Corporate)"];
