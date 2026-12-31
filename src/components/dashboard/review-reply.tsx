"use client";

import { useState, useTransition } from "react";
import { SendIcon } from "../icons";
import { reach } from "../reach";
import { respondToReview } from "./review-actions";

// The reply box under an unanswered review. One reply per review, so it disappears once the page refreshes with it.
export function ReviewReply({ id }: { id: string }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <form
      className="mt-3 flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => setError((await reach(respondToReview(id, text)))?.error ?? null));
      }}
    >
      <label htmlFor={`reply-${id}`} className="text-sm font-semibold text-ink">Reply publicly</label>
      <textarea
        id={`reply-${id}`}
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={2}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `reply-${id}-error` : undefined}
        placeholder="Thank the client or add context. You can reply once."
        className="w-full rounded-xl border border-line px-3 py-2 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
      />
      {error && <p id={`reply-${id}-error`} role="alert" className="text-sm font-medium text-[#c62828]">{error}</p>}
      <button type="submit" disabled={pending} className="inline-flex items-center gap-1.5 self-start rounded-xl bg-brand px-4 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
        <SendIcon size={18} /> {pending ? "Posting…" : "Post Reply"}
      </button>
    </form>
  );
}
