"use server";

import { refresh } from "next/cache";
import { api, ApiError } from "@/lib/api/http";
import { withAuth } from "@/lib/session";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The advocate's public reply to a review. The backend allows one reply per review (409 on a second). */
export async function respondToReview(id: unknown, response: unknown): Promise<{ error: string } | undefined> {
  if (typeof id !== "string" || !UUID.test(id)) return { error: "Unknown review." };
  const text = typeof response === "string" ? response.trim() : "";
  if (!text) return { error: "Write your reply first." };
  try {
    await withAuth((token) => api<unknown>(`/reviews/${id}/response`, { method: "POST", body: { response: text }, token }));
  } catch (e) {
    return { error: e instanceof ApiError ? e.detail : "Something went wrong. Please try again." };
  }
  refresh();
}
