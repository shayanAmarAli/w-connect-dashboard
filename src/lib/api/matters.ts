import "server-only";

import { authed } from "../session";
import { ApiError, api } from "./http";

// The matter workspace (contract §7–8), shared by both dashboards: an advocate's cases and a client's matters, their
// message threads, documents and hearings, plus the client's briefs (problems) and the proposals on them.

export type MatterStatus = "active" | "closure_requested" | "completed" | "closed";
export type PaymentStatus = "pending" | "held" | "released" | "refunded" | "failed";
export type MatterRole = "client" | "lawyer";

export type MatterView = {
  id: string;
  title: string;
  lawyerName: string;
  clientName: string;
  status: MatterStatus;
  openedAt: string;
  unread: number;
  lastActivityAt?: string | null;
  nextHearingAt?: string | null;
  nextHearingVenue?: string | null;
  feePkr?: number | null;
  paymentStatus?: PaymentStatus | null;
};

export type MatterDetail = { matter: MatterView; myRole: MatterRole };

/** `readAt` is absent until the other side has opened the thread (the "Seen" mark). */
export type MatterMessage = { id: string; senderRole: MatterRole; body: string; sentAt: string; readAt?: string | null };

export const DOC_TYPES = ["petition", "evidence", "id", "record", "other"] as const;
export type DocType = (typeof DOC_TYPES)[number];

export type MatterDocument = { id: string; name: string; uploadedBy: string; docType: DocType; uploadedAt: string };

export type Hearing = { id: string; title: string; scheduledAt: string; venue: string; status: "scheduled" | "held" | "adjourned" | "cancelled" };

export type ProposalView = {
  id: string;
  lawyerName: string;
  lawyerId?: string;
  feePkr: number;
  note: string;
  status: "awaiting_client" | "accepted" | "declined" | "withdrawn";
  sentAt: string;
  matterId?: string | null;
};

export type ProblemView = {
  id: string;
  title: string;
  specialization: string;
  city: string;
  description: string;
  status: "open" | "proposal_accepted" | "closed";
  postedAt: string;
  proposals: ProposalView[];
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isId = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

const get = <T,>(path: string) => authed((token) => api<T>(path, { token }));

/** A detail read: a malformed id, an unknown one (404) or someone else's (403) is "not found". */
async function getOrNull<T>(path: string): Promise<T | null> {
  try {
    return await get<T>(path);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 403)) return null;
    throw e;
  }
}

export const getMatters = (role: MatterRole) => get<MatterView[]>(role === "lawyer" ? "/matters/assigned" : "/matters/me");

export const getMatter = (id: string) => (isId(id) ? getOrNull<MatterDetail>(`/matters/${id}`) : Promise.resolve(null));

/** Reading the thread marks the other side's messages read, so call it only for the thread on screen. */
export const getMessages = (matterId: string) => get<MatterMessage[]>(`/matters/${matterId}/messages`);

export const getDocuments = (matterId: string) => get<MatterDocument[]>(`/matters/${matterId}/documents`);

export const getHearings = (matterId: string) => get<Hearing[]>(`/matters/${matterId}/hearings`);

/** A presigned download URL valid for 10 minutes: fetch it when the file is opened, never cache it. */
export const getDocumentUrl = (matterId: string, documentId: string) =>
  isId(matterId) && isId(documentId) ? getOrNull<{ url: string }>(`/matters/${matterId}/documents/${documentId}/url`) : Promise.resolve(null);

export type MatterFile = MatterDocument & { matter: Pick<MatterView, "id" | "title" | "clientName" | "lawyerName"> };

// Most recently active matters first, a few at a time, so a long case list can't fan out into dozens of parallel calls.
// shortcut: files of matters beyond the newest 30 aren't listed; add a documents-across-matters endpoint if that matters.
const MAX_MATTERS = 30;
const BATCH = 5;

/**
 * Every document across the user's matters, newest first, each with its matter. One matter's files failing to load
 * doesn't sink the page: it's counted in `missing` so the page can say so. If every matter fails, the error propagates.
 */
export async function getAllDocuments(role: MatterRole): Promise<{ matters: MatterView[]; files: MatterFile[]; missing: number }> {
  const matters = await getMatters(role);
  const recent = matters.toSorted((a, b) => (b.lastActivityAt ?? b.openedAt).localeCompare(a.lastActivityAt ?? a.openedAt)).slice(0, MAX_MATTERS);
  const files: MatterFile[] = [];
  const failures: unknown[] = [];
  for (let i = 0; i < recent.length; i += BATCH) {
    const batch = recent.slice(i, i + BATCH);
    const docs = await Promise.allSettled(batch.map((m) => getDocuments(m.id)));
    batch.forEach(({ id, title, clientName, lawyerName }, j) => {
      const r = docs[j];
      if (r.status === "rejected") failures.push(r.reason);
      else files.push(...r.value.map((d) => ({ ...d, matter: { id, title, clientName, lawyerName } })));
    });
  }
  if (recent.length > 0 && failures.length === recent.length) throw failures[0];
  return { matters, files: files.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt)), missing: failures.length };
}

export const getProblems = () => get<ProblemView[]>("/problems/me");
