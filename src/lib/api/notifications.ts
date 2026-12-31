import "server-only";

import { authed } from "../session";
import { api } from "./http";

// GET /notifications: the signed-in user's latest 50, newest first. `href` is a path on the web app (/matters/{id},
// /account/payments…); dashboardHref maps it to the dashboard's own page, or none when the dashboard has no equivalent.

export type NotificationKind = "matter" | "consultation" | "order" | "review" | "verification" | "blog" | "payment" | "reminder";

export type ApiNotification = {
  id: string;
  kind: NotificationKind | (string & {}); // unknown kinds still render
  title: string;
  body: string;
  href?: string | null;
  read: boolean;
  createdAt: string;
};

export const getNotifications = () => authed((token) => api<ApiNotification[]>("/notifications", { token }));

type Side = "advocate" | "client";

const MATTER = /^\/matters\/([0-9a-f-]{36})$/i;

const LINKS: Record<Side, Record<string, { label: string; href: string }>> = {
  advocate: {
    "/lawyer": { label: "View Appointments", href: "/advocate/appointments" },
    "/lawyer/schedule": { label: "View Appointments", href: "/advocate/appointments" },
    "/lawyer/earnings": { label: "View Earnings", href: "/advocate/earnings" },
    "/lawyer/onboarding": { label: "View Verification", href: "/advocate/verification" },
  },
  client: {
    "/account/consultations": { label: "View Consultations", href: "/client/consultations" },
    "/account/payments": { label: "View Payments", href: "/client/payments" },
    "/account/problems": { label: "View Briefs", href: "/client/briefs" },
  },
};

export function dashboardLink(side: Side, href?: string | null): { label: string; href: string } | undefined {
  if (!href) return undefined;
  const matter = MATTER.exec(href);
  if (matter) return side === "advocate" ? { label: "Open Case", href: `/advocate/cases/${matter[1]}` } : { label: "Open Messages", href: "/client/messages" };
  return LINKS[side][href];
}
