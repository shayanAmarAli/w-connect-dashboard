import "server-only";

import { cache } from "react";
import { authed } from "../session";
import { api } from "./http";

// Badge counts for the dashboard shell (top bar bell, sidebar). A count that fails to load is left out (undefined) rather
// than breaking the shell. Memoized per request, so the top bar and the sidebar share one set of calls.
// Advocate "Consultation Requests" are the open client briefs the advocate hasn't proposed on yet (GET /problems/feed):
// the backend confirms paid bookings automatically, so briefs are the requests an advocate actually acts on.
export const shellCounts = cache(async (side: "lawyer" | "client") => {
  const [notifications, matters, feed] = await Promise.allSettled([
    authed((token) => api<{ unread: number }>("/notifications/unread-count", { token })),
    authed((token) => api<{ unread: number }[]>(side === "lawyer" ? "/matters/assigned" : "/matters/me", { token })),
    side === "lawyer" ? authed((token) => api<{ alreadyProposed: boolean }[]>("/problems/feed", { token })) : Promise.resolve(undefined),
  ]);
  return {
    notifications: notifications.status === "fulfilled" ? notifications.value.unread : undefined,
    messages: matters.status === "fulfilled" ? matters.value.reduce((n, m) => n + m.unread, 0) : undefined,
    requests: feed.status === "fulfilled" && feed.value ? feed.value.filter((p) => !p.alreadyProposed).length : undefined,
  };
});
