import type { ClientConsultation, ConsultationMode } from "@/lib/api/client";
import type { Status } from "../dashboard/appointments-data";

// Groups the client's consultations (GET /consultations/me) for the home (12), My Appointments (15) and Consultations
// (16). Upcoming is soonest first; the others most recent first. Kept out of the "use client" components so server pages
// can call it, and so time-dependent flags are decided once on the server (no hydration mismatch).

/** A consultation as the client cards show it, with what the client may do now. */
export type ClientAppointment = ClientConsultation & { chip: Status; note: string; canCancel: boolean; canConfirm: boolean };

const NOTE: Record<ClientConsultation["status"], [Status, string]> = {
  requested: ["Pending", "Waiting for your payment to complete."],
  confirmed: ["Confirmed", "Consultation confirmed."],
  completion_requested: ["Confirmed", "Your advocate marked this consultation as held. Please confirm."],
  completed: ["Completed", "Consultation completed successfully."],
  no_show: ["Cancelled", "Marked as a missed consultation."],
  declined: ["Cancelled", "Declined by the advocate."],
  cancelled_by_client: ["Cancelled", "You cancelled this consultation."],
  cancelled_by_lawyer: ["Cancelled", "Cancelled by the advocate."],
  expired: ["Cancelled", "The payment window closed before payment."],
};

const ACTIVE = new Set(["requested", "confirmed", "completion_requested"]);
const PAST = new Set(["completed", "no_show"]);

export function groupConsultations(list: ClientConsultation[], now = Date.now()) {
  const rows: ClientAppointment[] = list.map((c) => {
    const [chip, note] = NOTE[c.status] ?? ["Cancelled", "Closed."];
    return {
      ...c,
      chip,
      note,
      // The backend's rules: cancel while requested or confirmed; confirm it happened once it has started.
      canCancel: c.status === "requested" || c.status === "confirmed",
      canConfirm: (c.status === "confirmed" || c.status === "completion_requested") && Date.parse(c.scheduledAt) <= now,
    };
  });
  const byTime = (a: ClientAppointment, b: ClientAppointment) => a.scheduledAt.localeCompare(b.scheduledAt);
  return {
    upcoming: rows.filter((c) => ACTIVE.has(c.status)).sort(byTime),
    past: rows.filter((c) => PAST.has(c.status)).sort((a, b) => byTime(b, a)),
    cancelled: rows.filter((c) => !ACTIVE.has(c.status) && !PAST.has(c.status)).sort((a, b) => byTime(b, a)),
  };
}

export const modeLabel = (mode: ConsultationMode) => (mode === "video" ? "Online Consultation" : mode === "phone" ? "Phone Consultation" : "In-Person Consultation");
