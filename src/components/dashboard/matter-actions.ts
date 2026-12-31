"use server";

import { refresh } from "next/cache";
import { ApiError, api } from "@/lib/api/http";
import { DOC_TYPES, type MatterMessage, isId } from "@/lib/api/matters";
import { withAuth } from "@/lib/session";

// Matter workspace writes for both dashboards: messages, documents, hearings, closing a matter, accepting a proposal.
// Every argument comes from the browser, so each is re-checked here; the backend checks participation and state again.
// `detail` from a backend error is safe to show.

export type Failure = { error: string };

const fail = (e: unknown): Failure => ({ error: e instanceof ApiError ? e.detail : "Something went wrong. Please try again." });
const badId: Failure = { error: "That matter couldn't be found. Please refresh the page." };

const MAX_MESSAGE = 4000;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const FILE_TYPES = /^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/;

/** The thread, for the 5-second poll while it is open. Reading it marks the other side's messages read. */
export async function loadMessages(matterId: string): Promise<{ messages: MatterMessage[] } | Failure> {
  if (!isId(matterId)) return badId;
  try {
    return { messages: await withAuth((token) => api<MatterMessage[]>(`/matters/${matterId}/messages`, { token })) };
  } catch (e) {
    return fail(e);
  }
}

export async function sendMessage(matterId: string, rawBody: string): Promise<{ message: MatterMessage } | Failure> {
  if (!isId(matterId)) return badId;
  const body = typeof rawBody === "string" ? rawBody.trim() : "";
  if (!body) return { error: "Type a message first." };
  if (body.length > MAX_MESSAGE) return { error: `Messages can be up to ${MAX_MESSAGE} characters.` };
  try {
    return { message: await withAuth((token) => api<MatterMessage>(`/matters/${matterId}/messages`, { method: "POST", body: { body }, token })) };
  } catch (e) {
    return fail(e);
  }
}

/** Form fields: `matterId`, `docType` and `file` (images or PDF, up to 10 MB, as the backend accepts). */
export async function uploadDocument(form: FormData): Promise<{ ok: true } | Failure> {
  const matterId = form.get("matterId");
  const docType = form.get("docType");
  const file = form.get("file");
  if (!isId(matterId)) return { error: "Choose the case this file belongs to." };
  if (typeof docType !== "string" || !(DOC_TYPES as readonly string[]).includes(docType)) return { error: "Choose a document type." };
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a file to upload." };
  if (!FILE_TYPES.test(file.type)) return { error: `${file.name} isn't a PDF or an image (JPG, PNG, WebP, HEIC).` };
  if (file.size > MAX_FILE_BYTES) return { error: `${file.name} is larger than 10 MB.` };

  const body = new FormData();
  body.append("file", file, file.name);
  body.append("docType", docType);
  try {
    await withAuth((token) => api(`/matters/${matterId}/documents`, { method: "POST", body, token }));
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

/** A fresh presigned link (valid 10 minutes) for opening or downloading one file. */
export async function documentUrl(matterId: string, documentId: string): Promise<{ url: string } | Failure> {
  if (!isId(matterId) || !isId(documentId)) return { error: "That file couldn't be found." };
  try {
    return await withAuth((token) => api<{ url: string }>(`/matters/${matterId}/documents/${documentId}/url`, { token }));
  } catch (e) {
    return fail(e);
  }
}

/** `scheduledAt` is the datetime-local value ("2027-01-15T10:00"), read as Pakistan time. */
export async function addHearing(matterId: string, input: { title: string; scheduledAt: string; venue: string }): Promise<{ ok: true } | Failure> {
  if (!isId(matterId)) return badId;
  const title = typeof input?.title === "string" ? input.title.trim() : "";
  const venue = typeof input?.venue === "string" ? input.venue.trim() : "";
  const local = typeof input?.scheduledAt === "string" ? input.scheduledAt : "";
  if (!title || title.length > 200) return { error: "Enter a hearing title (up to 200 characters)." };
  if (!venue || venue.length > 200) return { error: "Enter the court or venue (up to 200 characters)." };
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local)) return { error: "Choose the hearing date and time." };
  const at = new Date(`${local}:00+05:00`); // Pakistan has no daylight saving: always UTC+5
  if (Number.isNaN(at.getTime())) return { error: "Choose a valid hearing date and time." };
  if (at.getTime() < Date.now()) return { error: "Choose a date and time in the future." };
  try {
    await withAuth((token) => api(`/matters/${matterId}/hearings`, { method: "POST", body: { title, scheduledAt: at.toISOString(), venue }, token }));
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

/** Advocate: ask the client to confirm the work is done (the escrow is released on their confirmation). */
export async function requestClosure(matterId: string): Promise<{ ok: true } | Failure> {
  return matterStep(matterId, "request-closure");
}

/** Client: confirm the work is done, which releases the fee to the advocate. */
export async function confirmCompletion(matterId: string): Promise<{ ok: true } | Failure> {
  return matterStep(matterId, "confirm-completion");
}

async function matterStep(matterId: string, step: "request-closure" | "confirm-completion"): Promise<{ ok: true } | Failure> {
  if (!isId(matterId)) return badId;
  try {
    await withAuth((token) => api(`/matters/${matterId}/${step}`, { method: "POST", token }));
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

/** Client: accept one advocate's proposal on a brief. Charges the fee into escrow and opens the matter. */
export async function acceptProposal(proposalId: string, paymentMethod: string): Promise<{ matterId: string } | Failure> {
  if (!isId(proposalId)) return { error: "That proposal couldn't be found. Please refresh the page." };
  if (paymentMethod !== "jazzcash" && paymentMethod !== "easypaisa") return { error: "Choose JazzCash or Easypaisa." };
  try {
    const { matterId } = await withAuth((token) => api<{ matterId: string }>(`/proposals/${proposalId}/accept`, { method: "POST", body: { paymentMethod }, token }));
    refresh();
    return { matterId };
  } catch (e) {
    return fail(e);
  }
}
