// Sample notifications for client Hassan Raza (screen 22), built from the shared client data so a notification never
// disagrees with the page it opens. Two are unread, matching the client bell and sidebar badge (layout.tsx).
import { dateParts } from "../dashboard/appointments-data";
import { BRIEFS, CLIENT_APPOINTMENTS, CLIENT_CONVERSATIONS, findAdvocate, formatPKR, PAYMENTS } from "./client-data";

export type ClientNotificationTab = "important" | "messages" | "updates";
export type ClientNotificationIcon = "calendar" | "chat" | "check" | "document" | "receipt" | "info";

export type ClientNotification = {
  id: string;
  tab: ClientNotificationTab;
  icon: ClientNotificationIcon;
  title: string;
  text: string;
  at: string; // "Dec 21, 2025 · 09:00 AM"
  unread: boolean;
  appointmentId?: string;
  link?: { label: string; href: string };
};

const nameOf = (advocateId?: string) => (advocateId && findAdvocate(advocateId)?.name) || "your advocate";

const upcoming = CLIENT_APPOINTMENTS.find((a) => a.id === "c-apt-1222");
const receipt = PAYMENTS.find((p) => p.id === "TXN20251220112045");
const inReview = BRIEFS.find((b) => b.id === "property-dispute");
const reportReady = BRIEFS.find((b) => b.id === "divorce-guidance");
const resolved = BRIEFS.find((b) => b.id === "fbr-notice");

// Messages: conversations that are still unread. Only the newest is unread here; the other was seen in the bell.
const messages: ClientNotification[] = CLIENT_CONVERSATIONS.filter((c) => c.unread > 0).map((c, i) => {
  const last = c.messages[c.messages.length - 1];
  return {
    id: `message-${c.advocateId}`, tab: "messages", icon: "chat", title: `New Message from ${nameOf(c.advocateId)}`,
    text: last.text, at: last.at, unread: i === 0, link: { label: "Open Messages", href: "/client/messages" },
  };
});

const list: (ClientNotification | false | undefined)[] = [
  upcoming && {
    id: `reminder-${upcoming.id}`, tab: "important", icon: "calendar", title: "Appointment Reminder",
    text: `Your consultation with ${nameOf(upcoming.advocateId)} is tomorrow, ${dateParts(upcoming.date).long}, at ${upcoming.start}.`,
    at: "Dec 21, 2025 · 09:00 AM", unread: true, appointmentId: upcoming.id,
    link: { label: "View Appointments", href: "/client/appointments" },
  },
  receipt && {
    id: `payment-${receipt.id}`, tab: "important", icon: "receipt", title: "Payment Receipt",
    text: `Your payment of ${formatPKR(receipt.amount)} for your consultation with ${nameOf(receipt.advocateId)} is completed. Your receipt is ready.`,
    at: receipt.at, unread: false, link: { label: "View Receipt", href: `/client/payments/${receipt.id}` },
  },
  ...messages,
  {
    id: "platform-update-dec", tab: "updates", icon: "info", title: "Platform Update",
    text: "We've added new features to improve your experience.", at: "Dec 12, 2025 · 10:00 AM", unread: false,
  },
  inReview && {
    id: `brief-${inReview.id}-review`, tab: "important", icon: "document", title: "Legal Brief In Review",
    text: `Your legal brief “${inReview.title}” is now In Review. Expected response in ${inReview.expectedResponse.toLowerCase()}.`,
    at: inReview.progress.find((s) => s.label === "Under Review")?.at ?? inReview.submitted, unread: false,
    link: { label: "View Brief", href: `/client/briefs/${inReview.id}` },
  },
  reportReady && {
    id: `brief-${reportReady.id}-report`, tab: "updates", icon: "document", title: "Document Ready",
    text: `The final report for “${reportReady.title}” from ${nameOf(reportReady.advocateId)} is now available.`,
    at: reportReady.progress.find((s) => s.label === "Final Report")?.at ?? reportReady.submitted, unread: false,
    link: { label: "View Brief", href: `/client/briefs/${reportReady.id}` },
  },
  resolved && {
    id: `brief-${resolved.id}-resolved`, tab: "updates", icon: "check", title: "Case Update",
    text: `Your legal brief “${resolved.title}” has been marked as Resolved.`,
    at: resolved.progress.find((s) => s.label === "Final Report")?.at ?? resolved.submitted, unread: false,
    link: { label: "View Brief", href: `/client/briefs/${resolved.id}` },
  },
];

export const CLIENT_NOTIFICATIONS: ClientNotification[] = list.filter((n): n is ClientNotification => !!n);
