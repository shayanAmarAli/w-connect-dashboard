"use client";

import { useRef, useState } from "react";
import type { DocType, MatterStatus } from "@/lib/api/matters";
import { UploadIcon } from "../icons";
import { documentUrl, uploadDocument } from "./matter-actions";
import type { DocumentKind } from "./sample-data";
import { Chip } from "./ui";

// Small parts shared by the matter screens of both dashboards: the matter status chip, file kind from a name, opening a
// stored file through a fresh presigned link, and the upload form.

const STATUS: Record<MatterStatus, { label: string; tone: "blue" | "amber" | "green" | "orange" }> = {
  active: { label: "Active", tone: "blue" },
  closure_requested: { label: "Closure Requested", tone: "amber" },
  completed: { label: "Completed", tone: "green" },
  closed: { label: "Closed", tone: "orange" },
};

export const matterStatusLabel = (s: MatterStatus) => STATUS[s]?.label ?? s;

export function MatterStatusChip({ status }: { status: MatterStatus }) {
  const s = STATUS[status] ?? { label: status, tone: "blue" as const };
  return <Chip tone={s.tone}>{s.label}</Chip>;
}

export const DOC_TYPE_LABEL: Record<DocType, string> = { petition: "Petition", evidence: "Evidence", id: "ID Document", record: "Court Record", other: "Other" };

/** The icon kind for a stored file, from its extension (the API doesn't send a type or size). */
export function fileKind(name: string): DocumentKind {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (ext === "pdf") return "PDF";
  if (["jpg", "jpeg", "png", "webp", "heic", "heif"].includes(ext)) return "JPG";
  return "DOCX";
}

/**
 * A button that opens a stored file in a new tab. The presigned link is requested on click (it expires in 10 minutes),
 * into a tab opened synchronously so popup blockers allow it.
 */
export function OpenFileButton({ matterId, documentId, className, children, ...rest }: { matterId: string; documentId: string; className: string; children: React.ReactNode } & React.AriaAttributes & { title?: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function open() {
    setBusy(true);
    setError(null);
    const tab = window.open("", "_blank");
    const res = await documentUrl(matterId, documentId).catch(() => ({ error: "Couldn't reach the server. Check your connection and try again." }));
    setBusy(false);
    if ("error" in res) {
      tab?.close();
      return setError(res.error);
    }
    if (tab) {
      tab.opener = null;
      tab.location.href = res.url;
    } else window.location.href = res.url;
  }
  return (
    <>
      <button type="button" onClick={open} disabled={busy} className={`${className} disabled:opacity-60`} {...rest}>
        {children}
      </button>
      {error && <span role="alert" className="basis-full text-[13px] font-medium text-[#c62828]">{error}</span>}
    </>
  );
}

const field = "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

/** Upload one file (PDF or image, up to 10 MB) to a matter; with several matters the user picks one. */
export function UploadDocumentForm({ matters, onDone }: { matters: { id: string; title: string }[]; onDone?: () => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  if (matters.length === 0) return <p className="text-sm text-body">Files are shared inside a case. Once a case is open, you can upload to it here.</p>;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setMessage(null);
    // A dropped connection (likely mid-upload on a weak network) rejects; report it rather than spin forever.
    const res = await uploadDocument(new FormData(e.currentTarget)).catch(() => ({ error: "Couldn't reach the server. Check your connection and try again." }));
    setPending(false);
    if ("error" in res) return setMessage({ ok: false, text: res.error });
    form.current?.reset();
    setMessage({ ok: true, text: "File uploaded." });
    onDone?.();
  }

  return (
    <form ref={form} onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      {matters.length === 1 ? (
        <input type="hidden" name="matterId" value={matters[0].id} />
      ) : (
        <label className="flex flex-col gap-1 text-sm font-semibold text-ink">
          Case
          <select name="matterId" required className={field}>
            {matters.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
        </label>
      )}
      <label className="flex flex-col gap-1 text-sm font-semibold text-ink">
        Document type
        <select name="docType" defaultValue="other" className={field}>
          {Object.entries(DOC_TYPE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label className="flex flex-col gap-1 text-sm font-semibold text-ink sm:col-span-2">
        File <span className="font-normal text-body">PDF or image (JPG, PNG, WebP, HEIC), up to 10 MB</span>
        <input name="file" type="file" required accept="application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif" className={`${field} file:mr-3 file:rounded-full file:border-0 file:bg-mint file:px-3 file:py-1 file:font-semibold file:text-brand`} />
      </label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
          <UploadIcon size={18} /> {pending ? "Uploading…" : "Upload"}
        </button>
        {message && <p role={message.ok ? "status" : "alert"} className={`text-sm font-medium ${message.ok ? "text-[#14894a]" : "text-[#c62828]"}`}>{message.text}</p>}
      </div>
    </form>
  );
}
