"use server";

import { refresh } from "next/cache";
import { api, ApiError } from "@/lib/api/http";
import { withAuth } from "@/lib/session";

// Read state for both dashboards' notification centres. The badge counts in the shell re-render with the page.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fail = (e: unknown) => ({ error: e instanceof ApiError ? e.detail : "Something went wrong. Please try again." });

export async function markNotificationRead(id: unknown): Promise<{ error: string } | undefined> {
  if (typeof id !== "string" || !UUID.test(id)) return { error: "Unknown notification." };
  try {
    await withAuth((token) => api<void>(`/notifications/${id}/read`, { method: "POST", token }));
  } catch (e) {
    return fail(e);
  }
  refresh();
}

export async function markAllNotificationsRead(): Promise<{ error: string } | undefined> {
  try {
    await withAuth((token) => api<void>("/notifications/read-all", { method: "POST", token }));
  } catch (e) {
    return fail(e);
  }
  refresh();
}
