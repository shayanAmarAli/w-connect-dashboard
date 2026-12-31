"use client";

import { useState, useTransition } from "react";
import { ArrowForwardIcon, BoltIcon, CalendarMonthIcon, CheckCircleIcon, CloseIcon, VideocamIcon } from "../icons";
import { reach } from "../reach";
import { type Appointment, isUpcoming } from "./consultation-status";
import { cancelAppointment, markHeld } from "./practice-actions";
import { Card } from "./ui";

// Appointment Details (42) actions. Mark as Held and Cancel call the API; cancelling asks for a second click first.
// shortcut: Join (video meetings aren't built yet) and Reschedule (no backend endpoint) keep data-pending; wire them when
// the meeting room and a reschedule API exist.
export function AppointmentActions({ a }: { a: Pick<Appointment, "id" | "status" | "mode"> }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const outline = "flex w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-brand py-3 font-heading text-[15px] font-bold text-navy hover:bg-mint disabled:opacity-60";

  const act = (action: (id: string) => Promise<{ error: string } | { ok: true }>) =>
    start(async () => {
      setError(null);
      const result = await reach(action(a.id));
      if ("error" in result) setError(result.error);
      setConfirming(false);
    });

  const actions = isUpcoming(a);
  return (
    <Card icon={<BoltIcon size={26} />} title="Appointment Actions">
      <div className="flex flex-col gap-3 px-5 pt-2 pb-5">
        {a.status === "confirmed" && a.mode === "video" && (
          <button type="button" data-pending="Video meetings" className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep">
            <VideocamIcon size={22} /> Join Video Meeting <ArrowForwardIcon size={20} />
          </button>
        )}
        {a.status === "confirmed" && (
          <button type="button" disabled={pending} onClick={() => act(markHeld)} className={outline}>
            <CheckCircleIcon size={20} className="text-brand" /> Mark as Held
          </button>
        )}
        {actions && (
          <>
            <button type="button" data-pending="Rescheduling" className={outline}><CalendarMonthIcon size={20} className="text-brand" /> Reschedule Appointment</button>
            {confirming ? (
              <div className="rounded-xl border border-[#f5c2c2] bg-[#fdf0f0] p-3 text-sm text-ink">
                <p>{a.status === "confirmed" ? "The client will be refunded and notified." : "The unpaid booking will be declined and the client notified."}</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" disabled={pending} onClick={() => act(cancelAppointment)} className="flex-1 rounded-lg bg-[#d32f2f] py-2 font-heading font-bold text-white hover:bg-[#b71c1c] disabled:opacity-60">
                    {pending ? "Cancelling…" : "Yes, cancel"}
                  </button>
                  <button type="button" disabled={pending} onClick={() => setConfirming(false)} className="flex-1 rounded-lg border border-line bg-white py-2 font-heading font-bold text-ink">Keep it</button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setConfirming(true)} className={outline}><CloseIcon size={20} className="text-brand" /> Cancel Appointment</button>
            )}
          </>
        )}
        {a.status === "completion_requested" && <p className="rounded-xl bg-mint px-3 py-2.5 text-sm text-ink">Marked as held. Waiting for the client to confirm; your share is released once they do.</p>}
        {!actions && a.status !== "completion_requested" && <p className="text-sm text-body">No actions for this appointment.</p>}
        {error && <p role="alert" className="rounded-xl bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#c62828]">{error}</p>}
      </div>
    </Card>
  );
}
