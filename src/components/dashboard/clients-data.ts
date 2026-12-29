// Client helpers for My Cases (33), Case Details (34), Client Details (56) and Client Communication (59). Kept out of the
// "use client" component files so server pages can call them.
import { findConversation } from "./messages-data";
import { DOCUMENTS, casesForClient } from "./sample-data";

// shortcut: sample notes only, nothing is saved; load and save them through the notes API (private to the advocate).
export const CLIENT_NOTES: Record<string, { text: string; by: string; at: string }[]> = {
  "sara-ahmed": [{ text: "Client prefers email communication.", by: "Ayesha Khan", at: "Dec 14, 2025" }],
};

// Files on any of the client's cases.
export function clientDocuments(clientId: string) {
  const caseIds = new Set(casesForClient(clientId).map((c) => c.id));
  return DOCUMENTS.filter((d) => caseIds.has(d.caseId));
}

// The per-client thread (59) when there is one, otherwise the inbox (36); design-variants B5.
export function messageHref(clientId: string) {
  return findConversation(clientId) ? `/advocate/clients/${clientId}/communication` : "/advocate/messages";
}
