import "server-only";

import { paymentRows } from "@/components/client/payments-data";
import { authed } from "../session";
import { api } from "./http";

// The client dashboard's reads: consultations, payments, review eligibility, the counts on the home page and the public
// blog for Legal Guides. Any signed-in user can call these (lawyers book and pay as clients too).

export type ConsultationMode = "phone" | "in_person" | "video";
export type ConsultationStatus =
  | "requested"
  | "confirmed"
  | "completion_requested"
  | "declined"
  | "completed"
  | "cancelled_by_client"
  | "cancelled_by_lawyer"
  | "no_show"
  | "expired";

export type Consultation = {
  id: string;
  lawyerName?: string;
  lawyerId?: string;
  mode: ConsultationMode;
  scheduledAt: string;
  status: ConsultationStatus;
  feePkr: number;
  lawyerPhotoUrl?: string | null;
};

/** The advocate's public profile fields the client screens show next to a consultation. */
export type LawyerCard = { id: string; name: string; city: string; rating: number; reviews: number; primary: string; photoUrl?: string | null };

export type ClientConsultation = Consultation & { lawyer?: LawyerCard };

export type PaymentStatus = "pending" | "held" | "released" | "refunded" | "failed";

export type Payment = {
  id: string;
  amountPkr: number;
  method: string; // "jazzcash" | "easypaisa" today
  status: PaymentStatus;
  consultationId: string | null;
  matterId: string | null;
  at: string;
};

export type Engagement = { type: "consultation" | "matter"; id: string; label: string; completedAt: string };

export type ProblemSummary = { id: string; title: string; status: "open" | "proposal_accepted" | "closed"; postedAt: string };
export type MatterSummary = { id: string; title: string; lawyerName: string; unread: number };

export type PostCard = { id: string; slug: string; title: string; topic: string; excerpt: string; readMins: number; publishedAt: string; featured: boolean };

// Public profile; a lawyer that can't be loaded (removed, suspended, backend hiccup) is simply shown without it.
const getLawyer = (id: string) =>
  api<LawyerCard>(`/lawyers/${encodeURIComponent(id)}`).then(
    ({ id, name, city, rating, reviews, primary, photoUrl }): LawyerCard => ({ id, name, city, rating, reviews, primary, photoUrl }),
    () => undefined,
  );

/** The user's consultations, newest first, each with its advocate's public profile. */
export async function getMyConsultations(): Promise<ClientConsultation[]> {
  const list = await authed((token) => api<Consultation[]>("/consultations/me", { token }));
  const ids = [...new Set(list.map((c) => c.lawyerId).filter((id) => id !== undefined))];
  const lawyers = new Map(await Promise.all(ids.map(async (id) => [id, await getLawyer(id)] as const)));
  return list.map((c) => ({ ...c, lawyer: c.lawyerId ? lawyers.get(c.lawyerId) : undefined }));
}

export const getMyPayments = () => authed((token) => api<Payment[]>("/payments/me", { token }));
/** Payments joined with the consultation or case each was for, newest first. */
export async function getPaymentRows() {
  const [payments, consultations, matters] = await Promise.all([getMyPayments(), getMyConsultations(), getMyMatters()]);
  return paymentRows(payments, consultations, matters);
}

export const getMyProblems = () => authed((token) => api<ProblemSummary[]>("/problems/me", { token }));
export const getMyMatters = () => authed((token) => api<MatterSummary[]>("/matters/me", { token }));

/** Completed engagements with this advocate the user hasn't reviewed yet. */
export const getEligible = (lawyerId: string) =>
  authed((token) => api<{ engagements: Engagement[] }>(`/reviews/eligible/${encodeURIComponent(lawyerId)}`, { token })).then((r) => r.engagements);

export const getBlogTopics = () => api<string[]>("/blog/topics");
export const getBlogPosts = () => api<PostCard[]>("/blog/posts");
