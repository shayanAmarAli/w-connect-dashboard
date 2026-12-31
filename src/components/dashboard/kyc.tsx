import Link from "next/link";
import { ArrowForwardIcon, CalendarMonthIcon, CheckCircleIcon, CheckIcon, DescriptionIcon, ErrorIcon, HourglassTopIcon, LightbulbIcon, ScheduleIcon, VerifiedUserIcon } from "../icons";
import { KYC_DOCUMENTS, type KycDocumentKey, type KycReview } from "./kyc-data";
import { Card, Chip } from "./ui";

// Verification Status (62) and the rejection notice of Document Rejection & Resubmission (63). The upload forms of 61 and
// 63 are client components in kyc-upload.tsx.

const SUMMARY = {
  Rejected: { title: "A Document Needs Your Attention", text: "One or more documents were not approved. Upload a corrected file to continue.", icon: <ErrorIcon size={52} className="text-[#d32f2f]" />, box: "from-[#fdecec] to-[#fff6f6]" },
  "In Review": { title: "Your Documents are Under Review", text: "We'll notify you once the verification is complete.", icon: <ScheduleIcon size={52} className="text-brand" />, box: "from-[#e4f3ea] to-[#f4faf6]" },
  Approved: { title: "All Documents Approved", text: "Your account is verified.", icon: <VerifiedUserIcon size={52} className="text-brand" />, box: "from-[#e4f3ea] to-[#f4faf6]" },
};

// The headline follows the most urgent document: any rejection, else anything still in review, else all approved.
function overall(review: Record<KycDocumentKey, KycReview>): KycReview {
  const states = Object.values(review);
  return states.includes("Rejected") ? "Rejected" : states.includes("In Review") ? "In Review" : "Approved";
}

const ROW = {
  Approved: { marker: <span className="flex size-10 items-center justify-center rounded-full bg-brand text-white"><CheckIcon size={24} /></span>, text: "Document uploaded successfully", chip: <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Approved</Chip> },
  "In Review": { marker: <span className="flex size-10 items-center justify-center rounded-full border-[3px] border-[#2563c9] bg-white"><span className="size-4 rounded-full bg-[#2563c9]" /></span>, text: "Document under review", chip: <Chip tone="blue" icon={<HourglassTopIcon size={16} />}>In Review</Chip> },
  Rejected: { marker: <span className="flex size-10 items-center justify-center rounded-full bg-[#d32f2f] text-white"><ErrorIcon size={24} /></span>, text: "Document not approved", chip: <Chip tone="red" icon={<ErrorIcon size={16} />}>Rejected</Chip> },
};

export function KycReviewCard({ review, submittedAt }: { review: Record<KycDocumentKey, KycReview>; submittedAt: string }) {
  const s = SUMMARY[overall(review)];
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div className={`m-3 flex flex-wrap items-center gap-4 rounded-2xl bg-linear-to-r px-5 py-4 ${s.box}`}>
        <span className="shrink-0">{s.icon}</span>
        <div className="min-w-0 flex-1 basis-56">
          <h2 className="font-heading text-xl font-bold text-navy">{s.title}</h2>
          <p className="text-[15px] text-ink">{s.text}</p>
        </div>
        <p className="rounded-2xl bg-white/80 px-5 py-2 text-center text-[15px] text-ink">
          Submitted on<br /><span className="font-semibold text-navy">{submittedAt}</span>
        </p>
      </div>
      <ol className="px-5 pb-3">
        {KYC_DOCUMENTS.map((d, i) => {
          const state = review[d.key];
          const row = ROW[state];
          return (
            <li key={d.key} className="relative flex flex-wrap items-center gap-4 border-b border-line py-4 last:border-b-0 sm:flex-nowrap">
              {/* Connector between the step markers; it ends at the last step. */}
              {i < KYC_DOCUMENTS.length - 1 && <span aria-hidden className="absolute top-[calc(50%+20px)] left-[19px] h-[calc(100%-40px)] w-0.5 bg-brand/70" />}
              <span className="relative shrink-0">{row.marker}</span>
              <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-mint text-brand"><d.icon size={34} /></span>
              <div className="min-w-0 flex-1 basis-40">
                <h3 className="font-heading text-lg font-bold text-navy">{d.label}</h3>
                <p className="text-[15px] text-body">{row.text}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                {row.chip}
                {state === "Rejected" && (
                  <Link href="/advocate/verification/resubmit" className="inline-flex items-center gap-1 font-heading text-sm font-bold text-brand hover:underline">
                    Resubmit <ArrowForwardIcon size={16} />
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function WhatHappensNext() {
  return (
    <Card icon={<LightbulbIcon size={28} />} title="What Happens Next?">
      <div className="flex flex-col items-center px-5 pt-1 pb-6">
        <p className="self-start text-[15px] text-ink">Our team will review your documents within 1–2 business days.</p>
        {/* Document-with-check illustration from the mockup, drawn with the icon set instead of an image asset. */}
        <span aria-hidden className="relative mt-5 flex size-32 items-center justify-center rounded-3xl bg-[#eef3fb]">
          <DescriptionIcon size={96} className="text-[#a9bde0]" />
          <CheckCircleIcon size={50} className="absolute -right-2 -bottom-2 rounded-full bg-white text-brand" />
        </span>
      </div>
    </Card>
  );
}

export function RejectionNotice({ reason, at }: { reason: string; at: string }) {
  return (
    <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#f5c2c2] bg-linear-to-r from-[#fde3e3] to-[#fdf0f0] px-5 py-4 shadow-soft">
      <ErrorIcon size={60} className="shrink-0 text-[#d32f2f]" />
      <div className="min-w-0 flex-1 basis-56">
        <h2 className="font-heading text-xl font-bold text-[#c62828]">Document Not Approved</h2>
        <p className="text-[15px] text-ink">Reason: {reason}</p>
      </div>
      <p className="flex items-start gap-2 rounded-2xl bg-white/80 px-4 py-2 text-[15px] text-ink">
        <CalendarMonthIcon size={22} className="shrink-0 text-[#c62828]" />
        <span>Rejected on<br /><span className="font-semibold text-navy">{at}</span></span>
      </p>
    </section>
  );
}
