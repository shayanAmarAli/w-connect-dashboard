"use server";

import { refresh } from "next/cache";
import { api, ApiError } from "@/lib/api/http";
import { withAuth } from "@/lib/session";

// Advocate practice writes: mark a consultation held, cancel it, send a proposal on a client brief, save the weekly
// availability. Every argument comes from the browser, so it is checked here; the backend checks ownership and state again
// and its `detail` (safe to show) comes back as the error.

export type Result = { error: string } | { ok: true };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

const fail = (e: unknown): Result => ({ error: e instanceof ApiError ? e.detail : "Something went wrong. Please try again." });

async function run(call: (token: string) => Promise<unknown>): Promise<Result> {
  try {
    await withAuth(call);
  } catch (e) {
    return fail(e);
  }
  refresh();
  return { ok: true };
}

/** "Mark as held": asks the client to confirm; money moves only once they do. */
export async function markHeld(id: unknown): Promise<Result> {
  if (typeof id !== "string" || !UUID.test(id)) return { error: "Unknown appointment." };
  return run((token) => api(`/consultations/${id}/complete`, { method: "POST", token }));
}

/** Cancels (or declines) a booking; a paid booking is refunded and the client is notified. */
export async function cancelAppointment(id: unknown): Promise<Result> {
  if (typeof id !== "string" || !UUID.test(id)) return { error: "Unknown appointment." };
  return run((token) => api(`/consultations/${id}/cancel-by-lawyer`, { method: "POST", token }));
}

export async function sendProposal(problemId: unknown, input: { fee?: unknown; note?: unknown }): Promise<Result> {
  if (typeof problemId !== "string" || !UUID.test(problemId)) return { error: "Unknown request." };
  const fee = Number(input?.fee);
  const note = typeof input?.note === "string" ? input.note.trim() : "";
  if (!Number.isInteger(fee) || fee < 0 || fee > 10_000_000) return { error: "Enter your fee in whole rupees." };
  if (!note) return { error: "Add a short note on how you would help." };
  if (note.length > 2000) return { error: "Keep the note under 2,000 characters." };
  return run((token) => api(`/problems/${problemId}/proposals`, { method: "POST", token, body: { fee, note } }));
}

/** Replaces the whole week (the backend's PUT is not a patch). */
export async function saveAvailability(windows: unknown): Promise<Result> {
  if (!Array.isArray(windows) || windows.length > 70) return { error: "Invalid availability." };
  const clean: { dayOfWeek: number; start: string; end: string }[] = [];
  for (const w of windows as unknown[]) {
    const { dayOfWeek, start, end } = (w ?? {}) as Record<string, unknown>;
    if (!Number.isInteger(dayOfWeek) || (dayOfWeek as number) < 0 || (dayOfWeek as number) > 6) return { error: "Invalid day." };
    if (typeof start !== "string" || typeof end !== "string" || !HHMM.test(start) || !HHMM.test(end)) return { error: "Times must be HH:MM." };
    if (start >= end) return { error: "Each slot must end after it starts." };
    clean.push({ dayOfWeek: dayOfWeek as number, start, end });
  }
  return run((token) => api("/availability/me", { method: "PUT", token, body: { windows: clean } }));
}
