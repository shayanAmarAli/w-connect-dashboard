"use client";

import { useState, useTransition } from "react";
import { SendIcon } from "../icons";
import { reach } from "../reach";
import { sendProposal } from "./practice-actions";
import { Card } from "./ui";

const NOTE_MAX = 2000;

// Request review (53): the advocate's answer to a client brief, a fee in whole PKR and a note (POST /problems/{id}/proposals).
export function ProposalForm({ problemId }: { problemId: string }) {
  const [fee, setFee] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const field = "w-full rounded-xl border border-line px-4 py-3 text-[15px] text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20";

  return (
    <Card icon={<SendIcon size={26} />} title="Send a Proposal">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            setError(null);
            const result = await reach(sendProposal(problemId, { fee, note }));
            if ("error" in result) setError(result.error);
          });
        }}
        className="flex flex-col gap-4 px-5 pt-2 pb-5"
      >
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-ink">Your fee (PKR)</span>
          <input type="number" inputMode="numeric" min={0} step={1} required value={fee} onChange={(e) => setFee(e.target.value)} placeholder="e.g. 15000" className={field} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-ink">Note for the client</span>
          <textarea rows={5} required maxLength={NOTE_MAX} value={note} onChange={(e) => setNote(e.target.value)} placeholder="How you would help and what the fee covers..." className={`${field} resize-y`} />
          <span className="text-right text-sm text-body" aria-live="polite">{note.length} / {NOTE_MAX}</span>
        </label>
        {error && <p role="alert" className="rounded-xl bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#c62828]">{error}</p>}
        <button type="submit" disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep disabled:opacity-60">
          <SendIcon size={20} /> {pending ? "Sending…" : "Send Proposal"}
        </button>
      </form>
    </Card>
  );
}
