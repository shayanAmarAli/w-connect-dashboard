import "server-only";

import { authed } from "../session";
import { api, apiOrNull } from "./http";

// Advocate practice reads: consultations (appointments), open client briefs (consultation requests), availability, and the
// matter, wallet and profile figures the dashboard home shows. Shapes checked against the running backend.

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

/** A lawyer-facing consultation row (GET /consultations/assigned). */
export type AssignedConsultation = {
  id: string;
  clientName: string;
  clientPhotoUrl?: string | null;
  mode: "phone" | "in_person" | "video";
  scheduledAt: string;
  status: ConsultationStatus;
  feePkr: number;
  lawyerSharePkr?: number | null;
};

/** An open, anonymized client brief (GET /problems/feed). */
export type FeedItem = {
  id: string;
  title: string;
  specialization: string;
  city: string;
  summary: string;
  budget: string;
  postedAt: string;
  alreadyProposed: boolean;
};

/** A proposal this advocate sent (GET /proposals/me). */
export type SentProposal = {
  id: string;
  problemId: string;
  problemTitle: string;
  feePkr: number;
  status: "awaiting_client" | "accepted" | "declined" | "withdrawn";
  sentAt: string;
};

/** A weekly availability window: dayOfWeek 0 = Monday … 6 = Sunday, times are PKT "HH:MM". */
export type AvailabilityWindow = { dayOfWeek: number; start: string; end: string };

export type AssignedMatter = {
  id: string;
  title: string;
  clientName: string;
  status: "active" | "closure_requested" | "completed" | "closed";
  openedAt: string;
  nextHearingAt?: string | null;
  nextHearingVenue?: string | null;
};

const get = <T>(path: string) => authed((token) => api<T>(path, { token }));

export const getAssignedConsultations = () => get<AssignedConsultation[]>("/consultations/assigned");
export const getBriefFeed = () => get<FeedItem[]>("/problems/feed");
export const getSentProposals = () => get<SentProposal[]>("/proposals/me");
export const getAvailability = async () => (await get<{ windows: AvailabilityWindow[] }>("/availability/me")).windows;
export const getAssignedMatters = () => get<AssignedMatter[]>("/matters/assigned");
export const getWalletBalance = async () => (await get<{ availablePkr: number }>("/lawyer/wallet")).availablePkr;
/** The advocate's live public profile; null until the application is approved (404). */
export const getOwnListing = () => authed((token) => apiOrNull<{ rating: number; reviews: number; years: number; verified: boolean }>("/lawyers/me", { token }));
