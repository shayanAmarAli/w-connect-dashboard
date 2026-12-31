import type { ClientConsultation, ConsultationMode, MatterSummary, Payment, PaymentStatus } from "@/lib/api/client";

// Payment History (23) and Payment Details (24) rows: GET /payments/me joined with the consultation or case each payment
// was for, so a row can name the advocate. Built on the server and passed to the client table.

export type PaymentRow = {
  id: string;
  at: string;
  amountPkr: number;
  method: string;
  status: PaymentStatus;
  kind: "Consultation" | "Case Fee";
  title: string;
  detail: string;
  lawyer?: { name: string; city?: string; photoUrl?: string | null };
  consultation?: { mode: ConsultationMode; scheduledAt: string };
};

export function paymentRows(payments: Payment[], consultations: ClientConsultation[], matters: MatterSummary[]): PaymentRow[] {
  const byConsultation = new Map(consultations.map((c) => [c.id, c]));
  const byMatter = new Map(matters.map((m) => [m.id, m]));
  return payments.map((p) => {
    const base = { id: p.id, at: p.at, amountPkr: p.amountPkr, method: p.method, status: p.status };
    const c = p.consultationId ? byConsultation.get(p.consultationId) : undefined;
    if (p.consultationId) {
      const name = c?.lawyer?.name ?? c?.lawyerName;
      return {
        ...base,
        kind: "Consultation" as const,
        title: "Consultation Fee",
        detail: name ? `Consultation with ${name}` : "Consultation",
        lawyer: name ? { name, city: c?.lawyer?.city, photoUrl: c?.lawyer?.photoUrl ?? c?.lawyerPhotoUrl } : undefined,
        consultation: c && { mode: c.mode, scheduledAt: c.scheduledAt },
      };
    }
    const m = p.matterId ? byMatter.get(p.matterId) : undefined;
    return { ...base, kind: "Case Fee" as const, title: "Case Fee", detail: m ? `${m.title} with ${m.lawyerName}` : "Legal case", lawyer: m ? { name: m.lawyerName } : undefined };
  });
}

/** What the client sees per payment status: `held` is paid and kept safe until the client confirms the work is done. */
export const PAYMENT_STATUS: Record<PaymentStatus, { label: string; tone: "green" | "blue" | "amber" | "red" | "purple"; banner: string; text: string }> = {
  pending: { label: "Pending", tone: "amber", banner: "Payment Pending", text: "We're waiting for your wallet to approve this payment." },
  held: { label: "Paid", tone: "blue", banner: "Payment Received", text: "Your payment is held safely until you confirm the advocate's work is complete." },
  released: { label: "Completed", tone: "green", banner: "Payment Successful", text: "Your payment has been processed successfully." },
  refunded: { label: "Refunded", tone: "purple", banner: "Payment Refunded", text: "This payment was refunded to you." },
  failed: { label: "Failed", tone: "red", banner: "Payment Not Collected", text: "Nothing was charged for this payment." },
};

/** "jazzcash" → "JazzCash"; unknown methods are shown as sent. */
export const methodName = (m: string) => ({ jazzcash: "JazzCash", easypaisa: "Easypaisa" })[m] ?? m;
