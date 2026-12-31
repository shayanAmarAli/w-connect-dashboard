"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowBackIcon, CheckCircleIcon, CloseIcon, CloudUploadIcon, DescriptionIcon, FolderIcon, InfoIcon, LightbulbIcon } from "../icons";
import { KYC_ACCEPT, KYC_DOCUMENTS, KYC_FORMATS, KYC_MAX_MB, type KycDocumentKey, findKycDocument, formatFileSize, kycFileProblem } from "./kyc-data";

// Upload parts of KYC Submission (61) and Resubmission (63). Choosing files and checking their type, size and count work
// in the browser; the transparent file input covers each drop area, so click and drag-and-drop both work natively.
// shortcut: nothing is uploaded. Once every required file is chosen the submit button carries data-pending (an honest
// "not connected yet" notice instead of a fake success); post the files to the lawyer-application API instead, then open
// Verification Status.

const primary = "inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep";
const outline = "inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-brand bg-white px-6 py-3 font-heading text-[15px] font-bold text-brand hover:bg-mint";

type Picked = { files: File[]; error?: string };

function pick(list: FileList | null, max: number): Picked {
  const files = Array.from(list ?? []);
  if (files.length > max) return { files: [], error: max === 1 ? "Choose one file." : `Choose up to ${max} files.` };
  const problem = files.map(kycFileProblem).find(Boolean);
  return problem ? { files: [], error: problem } : { files };
}

function FileList({ files, onRemove }: { files: File[]; onRemove: (i: number) => void }) {
  return (
    <ul className="mt-2 space-y-1.5">
      {files.map((f, i) => (
        <li key={`${f.name}-${i}`} className="flex items-center gap-2 rounded-lg bg-mint px-2.5 py-1.5 text-sm text-ink">
          <DescriptionIcon size={18} className="shrink-0 text-brand" />
          <span title={f.name} className="min-w-0 flex-1 truncate">{f.name}</span>
          <span className="shrink-0 text-[13px] text-body">{formatFileSize(f.size)}</span>
          <button type="button" onClick={() => onRemove(i)} aria-label={`Remove ${f.name}`} className="shrink-0 rounded-full p-0.5 text-body hover:bg-white hover:text-[#c62828]">
            <CloseIcon size={18} />
          </button>
        </li>
      ))}
    </ul>
  );
}

// One drop area: the compact "Upload File" box of screen 61 or the wide drag-and-drop zone of screen 63.
function UploadArea({ id, label, maxFiles, picked, onPick, wide }: { id: string; label: string; maxFiles: number; picked: Picked; onPick: (p: Picked) => void; wide?: boolean }) {
  const errorId = `${id}-error`;
  return (
    <div className="flex min-w-0 flex-col">
      <div
        className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed bg-[#f7faf8] text-center focus-within:border-brand hover:border-brand ${
          picked.error ? "border-[#e57373]" : "border-[#c6d6cd]"
        } ${wide ? "px-4 py-6" : "min-h-[150px] flex-1 px-3 py-4"}`}
      >
        <CloudUploadIcon size={wide ? 56 : 40} className="text-brand" />
        {wide ? (
          <>
            <p className="mt-1 font-heading text-lg font-bold text-navy">Upload Updated Document</p>
            <p className="text-[15px] text-body">Drag &amp; drop file here or <span className="font-semibold text-ink">click</span> to upload</p>
            <span className={`${outline} mt-3 py-2`}><FolderIcon size={20} /> Choose File</span>
          </>
        ) : (
          <>
            <p className="mt-1 font-heading text-lg font-bold text-brand">{picked.files.length ? "Change File" : "Upload File"}</p>
            <p className="text-[13px] text-body">{KYC_FORMATS}</p>
          </>
        )}
        <input
          id={id}
          type="file"
          accept={KYC_ACCEPT}
          multiple={maxFiles > 1}
          aria-label={`Upload ${label}`}
          aria-invalid={picked.error ? true : undefined}
          aria-describedby={picked.error ? errorId : undefined}
          onChange={(e) => {
            onPick(pick(e.target.files, maxFiles));
            e.target.value = ""; // so choosing the same file again after removing it still fires onChange
          }}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </div>
      {picked.error && <p id={errorId} className="mt-1.5 text-[13px] font-medium text-[#c62828]">{picked.error}</p>}
      {picked.files.length > 0 && <FileList files={picked.files} onRemove={(i) => onPick({ files: picked.files.filter((_, j) => j !== i) })} />}
    </div>
  );
}

function FormatsNote() {
  return (
    <p className="flex items-center gap-2.5 rounded-xl bg-mint px-4 py-2.5 text-sm text-ink">
      <InfoIcon size={22} className="shrink-0 text-brand" />
      <span>Supported formats: {KYC_FORMATS} <span aria-hidden className="mx-1.5 text-muted">|</span> Max file size: {KYC_MAX_MB} MB per file</span>
    </p>
  );
}

// Screen 61: the four required documents.
export function KycSubmissionForm() {
  const [picked, setPicked] = useState<Partial<Record<KycDocumentKey, Picked>>>({});
  const [summary, setSummary] = useState<string | null>(null);
  const complete = KYC_DOCUMENTS.every((d) => picked[d.key]?.files.length && !picked[d.key]?.error);

  function submit(e: React.FormEvent) {
    e.preventDefault(); // only reached while something is missing; a complete form's button is data-pending
    const missing = KYC_DOCUMENTS.filter((d) => !picked[d.key]?.files.length);
    setPicked((p) => ({ ...p, ...Object.fromEntries(missing.map((d) => [d.key, { files: [], error: p[d.key]?.error ?? "Add this document." }])) }));
    setSummary(`Add ${missing.length === 1 ? "the missing document" : `the ${missing.length} missing documents`} before submitting.`);
    if (missing[0]) document.getElementById(`kyc-${missing[0].key}`)?.focus();
  }

  return (
    <form onSubmit={submit} noValidate>
      <ul className="grid grid-cols-1 gap-4 px-5 pt-2 lg:grid-cols-2">
        {KYC_DOCUMENTS.map((d) => (
          <li key={d.key} className="grid grid-cols-1 gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft sm:grid-cols-[1fr_210px]">
            <div className="min-w-0">
              <span className="flex size-16 items-center justify-center rounded-full bg-mint-strong text-brand"><d.icon size={34} /></span>
              <h3 className="mt-3 font-heading text-xl leading-tight font-bold text-navy">{d.label}</h3>
              <p className="mt-1 text-[15px] text-ink">{d.hint}</p>
            </div>
            <UploadArea
              id={`kyc-${d.key}`}
              label={d.label}
              maxFiles={d.maxFiles}
              picked={picked[d.key] ?? { files: [] }}
              onPick={(p) => {
                setPicked((prev) => ({ ...prev, [d.key]: p }));
                setSummary(null);
              }}
            />
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-5 pb-5">
        <FormatsNote />
        <div className="flex flex-col items-end gap-1.5">
          <button type={complete ? "button" : "submit"} data-pending={complete ? "Submitting KYC documents" : undefined} className={primary}>
            <CheckCircleIcon size={22} /> Submit Documents
          </button>
          {summary && <p role="alert" className="text-sm font-medium text-[#c62828]">{summary}</p>}
        </div>
      </div>
    </form>
  );
}

// Screen 63: upload a corrected copy of one rejected document.
export function ResubmitForm({ documentKey, instruction }: { documentKey: KycDocumentKey; instruction: string }) {
  const doc = findKycDocument(documentKey);
  const [picked, setPicked] = useState<Picked>({ files: [] });
  const ready = picked.files.length > 0 && !picked.error;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault(); // only reached without a file; with one the button is data-pending
        setPicked((p) => ({ files: [], error: p.error ?? "Choose the updated document first." }));
        document.getElementById("kyc-resubmit")?.focus();
      }}
      className="flex flex-col gap-4"
    >
      <section className="rounded-2xl border border-line bg-white p-5 shadow-soft">
        <div className="flex flex-wrap items-center gap-5">
          <span className="flex size-24 shrink-0 items-center justify-center rounded-2xl bg-mint-strong text-brand"><doc.icon size={52} /></span>
          <div className="min-w-0">
            <h2 className="font-heading text-xl font-bold text-navy">{doc.label}</h2>
            <p className="mt-1 text-[15px] text-ink">{instruction}</p>
            <span className="mt-2 inline-block rounded-full bg-[#e3f4ea] px-2.5 py-0.5 text-[13px] font-medium text-[#137a46]">Required</span>
          </div>
        </div>
        <div className="mt-5">
          <UploadArea id="kyc-resubmit" label={`updated ${doc.label}`} maxFiles={doc.maxFiles} picked={picked} onPick={setPicked} wide />
          <p className="mt-2 text-center text-sm text-ink">
            Supported formats: {KYC_FORMATS} <span aria-hidden className="mx-1.5 text-muted">|</span> Max file size: {KYC_MAX_MB} MB
          </p>
        </div>
      </section>
      <p className="flex items-start gap-3 rounded-2xl border border-line bg-linear-to-r from-[#eef7f1] to-[#f7fbf8] px-5 py-3.5 text-[15px] text-ink">
        <LightbulbIcon size={28} className="shrink-0 text-brand" />
        <span><span className="font-heading font-bold text-navy">Tips:</span><br />Make sure the document is clear, complete and all details are visible.</span>
      </p>
      <div className="flex flex-wrap justify-between gap-3">
        <Link href="/advocate/verification/status" className={outline}><ArrowBackIcon size={20} /> Back to Verification Status</Link>
        <button type={ready ? "button" : "submit"} data-pending={ready ? "Resubmitting documents" : undefined} className={`${primary} px-10`}>
          <CheckCircleIcon size={22} /> Submit Again
        </button>
      </div>
    </form>
  );
}
