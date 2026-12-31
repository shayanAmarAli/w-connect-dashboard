"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { ArrowBackIcon, CheckCircleIcon, CloudUploadIcon, DescriptionIcon, InfoIcon, SaveIcon } from "../icons";
import { SITE } from "../site-url";
import { reach } from "../reach";
import { keepValues } from "./keep-values";
import { type KycResult, saveApplicationDetails, submitApplication, uploadKycDocument } from "./kyc-actions";
import { KYC_ACCEPT, KYC_FORMATS, KYC_MAX_MB, KYC_REQUIREMENT, KycIcon, SENIORITY, kycFileProblem } from "./kyc-data";
import { Chip } from "./ui";

// Interactive parts of KYC Submission (61) and Resubmission (63). The details form creates or updates the draft; each
// document uploads as soon as it is chosen (click or drag-and-drop onto the transparent file input); Submit sends the
// three consents with the policy version shown. The backend checks every rule again.

const primary = "inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep disabled:opacity-60";
const outline = "inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-brand bg-white px-6 py-3 font-heading text-[15px] font-bold text-brand hover:bg-mint";
const input = "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
const label = "mb-1 block text-sm font-semibold text-ink";

function Message({ state }: { state: KycResult }) {
  if (!state) return null;
  return "error" in state ? (
    <p role="alert" className="text-sm font-medium text-[#c62828]">{state.error}</p>
  ) : (
    <p role="status" className="text-sm font-medium text-[#137a46]">Saved.</p>
  );
}

export type KycDetails = {
  fullName: string;
  cnic: string;
  city: string;
  barCouncil: string;
  enrolmentYear: string;
  seniority: string;
  courtTier: string;
  fee: string;
  primarySpecialization: string;
};

export type KycOptions = { cities: string[]; barCouncils: string[]; courts: string[]; specializations: string[] };

function Select({ name, text, value, options }: { name: keyof KycDetails; text: string; value: string; options: string[] }) {
  return (
    <div>
      <label htmlFor={`kyc-${name}`} className={label}>{text} <span aria-hidden className="text-[#d93636]">*</span></label>
      <select id={`kyc-${name}`} name={name} required defaultValue={value} className={input}>
        <option value="" disabled>Choose…</option>
        {(value && !options.includes(value) ? [value, ...options] : options).map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

// The application's required details (the backend's draft needs them before any document can be stored).
export function KycDetailsForm({ initial, options, isNew }: { initial: KycDetails; options: KycOptions; isNew: boolean }) {
  const [state, action, saving] = useActionState((prev: KycResult, form: FormData) => reach(saveApplicationDetails(prev, form)), null);
  const [, startTransition] = useTransition();
  const field = (name: keyof KycDetails, text: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`kyc-${name}`} className={label}>{text} <span aria-hidden className="text-[#d93636]">*</span></label>
      <input id={`kyc-${name}`} name={name} required defaultValue={initial[name]} className={input} {...props} />
    </div>
  );
  return (
    <form onSubmit={(e) => keepValues(e, action, startTransition)} className="px-5 pt-1 pb-5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
        {field("fullName", "Full Name (as on CNIC)", { autoComplete: "name" })}
        {field("cnic", "CNIC Number", { placeholder: "35202-1234567-8", inputMode: "numeric" })}
        <Select name="city" text="City" value={initial.city} options={options.cities} />
        <Select name="barCouncil" text="Bar Council" value={initial.barCouncil} options={options.barCouncils} />
        {field("enrolmentYear", "Enrolment Year", { type: "number", min: 1950, max: new Date().getFullYear(), inputMode: "numeric" })}
        <Select name="seniority" text="Seniority" value={initial.seniority} options={SENIORITY} />
        <Select name="courtTier" text="Highest Court of Practice" value={initial.courtTier} options={options.courts} />
        <Select name="primarySpecialization" text="Main Specialization" value={initial.primarySpecialization} options={options.specializations} />
        {field("fee", "Consultation Fee (PKR)", { type: "number", min: 0, step: 1, inputMode: "numeric" })}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
        <Message state={state} />
        <button type="submit" disabled={saving} className={`${primary} py-2.5`}>
          <SaveIcon size={20} /> {saving ? "Saving…" : isNew ? "Save and Continue" : "Save Details"}
        </button>
      </div>
    </form>
  );
}

export type KycDocument = { key: string; label: string; requirement: string; provided: boolean; fileName?: string | null };

function DocumentCard({ doc, editable }: { doc: KycDocument; editable: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [uploading, startTransition] = useTransition();
  const id = `kyc-doc-${doc.key}`;
  const pick = (file: File | undefined) => {
    if (!file) return;
    const problem = kycFileProblem(file);
    if (problem) return setError(problem);
    const data = new FormData();
    data.append("key", doc.key);
    data.append("file", file);
    startTransition(async () => setError((await reach(uploadKycDocument(data)))?.error ?? null));
  };
  return (
    <li className="grid grid-cols-1 gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft sm:grid-cols-[1fr_210px]">
      <div className="min-w-0">
        <span className="flex size-16 items-center justify-center rounded-full bg-mint-strong text-brand"><KycIcon docKey={doc.key} size={34} /></span>
        <h3 className="mt-3 font-heading text-xl leading-tight font-bold text-navy">{doc.label}</h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-2">
          <Chip tone={doc.requirement === "required" ? "green" : "blue"}>{KYC_REQUIREMENT[doc.requirement] ?? doc.requirement}</Chip>
          {doc.provided && <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Uploaded</Chip>}
        </p>
        {doc.fileName && (
          <p className="mt-2 flex items-center gap-2 text-sm text-ink">
            <DescriptionIcon size={18} className="shrink-0 text-brand" />
            <span title={doc.fileName} className="min-w-0 truncate">{doc.fileName}</span>
          </p>
        )}
      </div>
      {editable && (
        <div className="flex min-w-0 flex-col">
          <div className={`relative flex min-h-[150px] flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed bg-[#f7faf8] px-3 py-4 text-center focus-within:border-brand hover:border-brand ${error ? "border-[#e57373]" : "border-[#c6d6cd]"}`}>
            <CloudUploadIcon size={40} className="text-brand" />
            <p className="mt-1 font-heading text-lg font-bold text-brand">{uploading ? "Uploading…" : doc.provided ? "Replace File" : "Upload File"}</p>
            <p className="text-[13px] text-body">JPG, PNG, WebP, HEIC</p>
            <input
              id={id}
              type="file"
              accept={KYC_ACCEPT}
              disabled={uploading}
              aria-label={`Upload ${doc.label}`}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              onChange={(e) => {
                pick(e.target.files?.[0]);
                e.target.value = ""; // so choosing the same file again still fires onChange
              }}
              className="absolute inset-0 cursor-pointer opacity-0 disabled:cursor-wait"
            />
          </div>
          {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] font-medium text-[#c62828]">{error}</p>}
        </div>
      )}
    </li>
  );
}

export function KycDocumentGrid({ documents, editable }: { documents: KycDocument[]; editable: boolean }) {
  return (
    <>
      <ul className="grid grid-cols-1 gap-4 px-5 pt-2 lg:grid-cols-2">
        {documents.map((d) => <DocumentCard key={d.key} doc={d} editable={editable} />)}
      </ul>
      <p className="mx-5 mt-4 flex w-fit items-center gap-2.5 rounded-xl bg-mint px-4 py-2.5 text-sm text-ink">
        <InfoIcon size={22} className="shrink-0 text-brand" />
        <span>Supported formats: {KYC_FORMATS} <span aria-hidden className="mx-1.5 text-muted">|</span> Max file size: {KYC_MAX_MB} MB per file</span>
      </p>
    </>
  );
}

const CONSENTS = [
  { name: "acceptedTerms", text: "I accept the Terms of Use", anchor: "#terms" },
  { name: "acceptedPrivacy", text: "I accept the Privacy Policy", anchor: "#privacy" },
  { name: "acceptedDeclarations", text: "I confirm the advocate declarations: my details and documents are true and my own", anchor: "#advocates" },
];

// The final step: consent to the current policy version (boxes start unticked; each acceptance is stored as evidence),
// then submit. Missing required documents are listed instead of a button that can only fail.
export function KycSubmitPanel({ policy, missing, again }: { policy: { version: string; url: string; effectiveDate: string }; missing: string[]; again?: boolean }) {
  const [state, action, submitting] = useActionState((prev: KycResult, form: FormData) => reach(submitApplication(prev, form)), null);
  const [, startTransition] = useTransition();
  const policyUrl = SITE + policy.url;
  return (
    <form onSubmit={(e) => keepValues(e, action, startTransition)} className="mx-5 mt-5 mb-5 rounded-2xl border border-line bg-[#f7faf8] p-4">
      <input type="hidden" name="policyVersion" value={policy.version} />
      <fieldset>
        <legend className="font-heading text-lg font-bold text-navy">Agreements</legend>
        <p className="text-sm text-body">
          Policies effective {policy.effectiveDate}.{" "}
          <a href={policyUrl} target="_blank" rel="noreferrer" className="font-semibold text-brand hover:underline">Read the policies</a>
        </p>
        <ul className="mt-3 space-y-2.5">
          {CONSENTS.map((c) => (
            <li key={c.name}>
              <label className="flex items-start gap-2.5 text-[15px] text-ink">
                <input type="checkbox" name={c.name} required className="mt-1 size-4 shrink-0 accent-brand" />
                <span>
                  {c.text}{" "}
                  <a href={policyUrl + c.anchor} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand hover:underline">(read)</a>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        {missing.length > 0 ? (
          <p className="text-sm font-medium text-[#b45309]">Upload these before submitting: {missing.join(", ")}.</p>
        ) : (
          <Message state={state} />
        )}
        <div className="ml-auto flex flex-wrap gap-3">
          {again && <Link href="/advocate/verification/status" className={outline}><ArrowBackIcon size={20} /> Back to Verification Status</Link>}
          <button type="submit" disabled={submitting || missing.length > 0} className={`${primary} ${again ? "px-10" : ""}`}>
            <CheckCircleIcon size={22} /> {submitting ? "Submitting…" : again ? "Submit Again" : "Submit Documents"}
          </button>
        </div>
      </div>
    </form>
  );
}
