import Link from "next/link";
import { ArrowForwardIcon, CheckCircleIcon, CheckIcon, DescriptionIcon, ErrorIcon, HourglassTopIcon, LightbulbIcon, ScheduleIcon, VerifiedUserIcon } from "../icons";
import { KYC_STATE, KycIcon, type KycState } from "./kyc-data";
import type { KycDocument } from "./kyc-upload";
import { Card, Chip } from "./ui";

// Verification Status (62) and the notice of Document Rejection & Resubmission (63), from GET /applications/me. The
// backend reviews the application as a whole, so each document shows whether it was uploaded and the overall decision;
// there is no per-document verdict. The upload forms are client components in kyc-upload.tsx.

const SUMMARY_STYLE: Record<KycState, { icon: React.ReactNode; box: string }> = {
  none: { icon: <DescriptionIcon size={52} className="text-[#b45309]" />, box: "from-[#fff4e0] to-[#fffaf2]" },
  draft: { icon: <DescriptionIcon size={52} className="text-[#b45309]" />, box: "from-[#fff4e0] to-[#fffaf2]" },
  submitted: { icon: <ScheduleIcon size={52} className="text-brand" />, box: "from-[#e4f3ea] to-[#f4faf6]" },
  returned: { icon: <ErrorIcon size={52} className="text-[#d32f2f]" />, box: "from-[#fdecec] to-[#fff6f6]" },
  rejected: { icon: <ErrorIcon size={52} className="text-[#d32f2f]" />, box: "from-[#fdecec] to-[#fff6f6]" },
  approved: { icon: <VerifiedUserIcon size={52} className="text-brand" />, box: "from-[#e4f3ea] to-[#f4faf6]" },
  verified: { icon: <VerifiedUserIcon size={52} className="text-brand" />, box: "from-[#e4f3ea] to-[#f4faf6]" },
};

const marker = {
  done: <span className="flex size-10 items-center justify-center rounded-full bg-brand text-white"><CheckIcon size={24} /></span>,
  review: <span className="flex size-10 items-center justify-center rounded-full border-[3px] border-[#2563c9] bg-white"><span className="size-4 rounded-full bg-[#2563c9]" /></span>,
  missing: <span className="flex size-10 items-center justify-center rounded-full border-[3px] border-[#c6d6cd] bg-white" />,
};

function row(state: KycState, provided: boolean) {
  if (!provided) return { marker: marker.missing, text: "Not uploaded yet", chip: <Chip tone="amber">Not Uploaded</Chip> };
  if (state === "approved" || state === "verified") return { marker: marker.done, text: "Document verified", chip: <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Approved</Chip> };
  if (state === "submitted") return { marker: marker.review, text: "Document under review", chip: <Chip tone="blue" icon={<HourglassTopIcon size={16} />}>In Review</Chip> };
  return { marker: marker.done, text: "Document uploaded successfully", chip: <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Uploaded</Chip> };
}

export function KycReviewCard({ state, submittedAt, documents }: { state: KycState; submittedAt?: string; documents: KycDocument[] }) {
  const s = { ...KYC_STATE[state], ...SUMMARY_STYLE[state] };
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div className={`m-3 flex flex-wrap items-center gap-4 rounded-2xl bg-linear-to-r px-5 py-4 ${s.box}`}>
        <span className="shrink-0">{s.icon}</span>
        <div className="min-w-0 flex-1 basis-56">
          <h2 className="font-heading text-xl font-bold text-navy">{s.label}</h2>
          <p className="text-[15px] text-ink">{s.text}</p>
          {(state === "none" || state === "draft") && (
            <Link href="/advocate/verification/submit" className="mt-1 inline-flex items-center gap-1 font-heading text-sm font-bold text-brand hover:underline">
              Continue your application <ArrowForwardIcon size={16} />
            </Link>
          )}
          {state === "returned" && (
            <Link href="/advocate/verification/resubmit" className="mt-1 inline-flex items-center gap-1 font-heading text-sm font-bold text-brand hover:underline">
              Update and resubmit <ArrowForwardIcon size={16} />
            </Link>
          )}
        </div>
        {submittedAt && (
          <p className="rounded-2xl bg-white/80 px-5 py-2 text-center text-[15px] text-ink">
            Submitted on<br /><span className="font-semibold text-navy">{submittedAt}</span>
          </p>
        )}
      </div>
      {documents.length === 0 ? (
        <p className="px-5 pb-5 text-[15px] text-ink">No documents on file.</p>
      ) : (
        <ol className="px-5 pb-3">
          {documents.map((d, i) => {
            const r = row(state, d.provided);
            return (
              <li key={d.key} className="relative flex flex-wrap items-center gap-4 border-b border-line py-4 last:border-b-0 sm:flex-nowrap">
                {/* Connector between the step markers; it ends at the last step. */}
                {i < documents.length - 1 && <span aria-hidden className="absolute top-[calc(50%+20px)] left-[19px] h-[calc(100%-40px)] w-0.5 bg-brand/70" />}
                <span className="relative shrink-0">{r.marker}</span>
                <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-mint text-brand"><KycIcon docKey={d.key} size={34} /></span>
                <div className="min-w-0 flex-1 basis-40">
                  <h3 className="font-heading text-lg font-bold text-navy">{d.label}</h3>
                  <p className="text-[15px] text-body">{r.text}</p>
                </div>
                <div className="shrink-0">{r.chip}</div>
              </li>
            );
          })}
        </ol>
      )}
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

export function RejectionNotice({ title, reason }: { title: string; reason?: string | null }) {
  return (
    <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#f5c2c2] bg-linear-to-r from-[#fde3e3] to-[#fdf0f0] px-5 py-4 shadow-soft">
      <ErrorIcon size={60} className="shrink-0 text-[#d32f2f]" />
      <div className="min-w-0 flex-1 basis-56">
        <h2 className="font-heading text-xl font-bold text-[#c62828]">{title}</h2>
        <p className="text-[15px] text-ink">{reason ? `Reason: ${reason}` : "The verification team didn't add a reason. Contact support if you're unsure what to change."}</p>
      </div>
    </section>
  );
}
