// Sample notifications for advocate "Ayesha Khan" (screen 47), built from the shared appointments, conversations and
// documents so a notification never disagrees with the page it opens. Three are unread, matching the bell and sidebar badge.
import { APPOINTMENTS, dateParts, findAppointment } from "./appointments-data";
import { KYC_REJECTION, findKycDocument } from "./kyc-data";
import { CONVERSATIONS } from "./messages-data";
import { findClient, findDocument } from "./sample-data";

export type NotificationTab = "requests" | "messages" | "updates";
export type NotificationIcon = "calendar" | "chat" | "document" | "check" | "star" | "wallet";

export type Notification = {
  id: string;
  tab: NotificationTab;
  icon: NotificationIcon;
  title: string;
  text: string;
  at: string; // "Dec 18, 2025 · 03:30 PM"
  unread: boolean;
  appointmentId?: string; // consultation requests: the pending appointment
  link?: { label: string; href: string };
};

const requests: Notification[] = APPOINTMENTS.filter((a) => a.status === "Pending").map((a) => ({
  id: `request-${a.id}`,
  tab: "requests",
  icon: "calendar",
  title: "New Consultation Request",
  text: `${a.client.name} has requested a consultation on ${dateParts(a.date).long} at ${a.start} regarding ${a.area.toLowerCase()}.`,
  at: a.bookedAt,
  unread: true,
  appointmentId: a.id,
}));

const messages: Notification[] = CONVERSATIONS.filter((c) => c.unread > 0).map((c, i) => {
  const last = c.messages[c.messages.length - 1];
  return {
    id: `message-${c.clientId}`,
    tab: "messages",
    icon: "chat",
    title: `New Message from ${findClient(c.clientId)?.name ?? "a client"}`,
    text: last.text,
    at: last.at,
    unread: i < 2, // the oldest one was seen in the bell, though the conversation is still unread
    link: { label: "Open Messages", href: "/advocate/messages" },
  };
});

const photos = findDocument("property-photos");
const confirmed = findAppointment("apt-1022");

const updates: Notification[] = [
  ...(photos
    ? [{
        id: "document-property-photos", tab: "updates", icon: "document", title: "Document Shared",
        text: `${photos.name} has been shared with you by ${photos.uploadedBy}.`, at: photos.uploaded, unread: false,
        link: { label: "View Document", href: `/advocate/documents/${photos.id}` },
      } satisfies Notification]
    : []),
  ...(confirmed
    ? [{
        id: "appointment-apt-1022", tab: "updates", icon: "check", title: "Appointment Confirmed",
        text: `Your appointment with ${confirmed.client.name} on ${dateParts(confirmed.date).long} at ${confirmed.start} is confirmed.`,
        at: confirmed.confirmedAt ?? confirmed.bookedAt, unread: false,
        link: { label: "View Appointment", href: `/advocate/appointments/${confirmed.id}` },
      } satisfies Notification]
    : []),
  {
    // Read, so the unread badge stays at three. Same rejection as screen 63 (kyc-data).
    id: "kyc-rejected-bar-council", tab: "updates", icon: "document", title: "Document Not Approved",
    text: `Your ${findKycDocument(KYC_REJECTION.document).label} was not approved: ${KYC_REJECTION.reason.charAt(0).toLowerCase()}${KYC_REJECTION.reason.slice(1)}`,
    at: KYC_REJECTION.at.replace(" • ", " · "), unread: false, link: { label: "Resubmit Document", href: "/advocate/verification/resubmit" },
  },
  {
    id: "review-hina-khan", tab: "updates", icon: "star", title: "New Review Received", text: "5 Stars from Hina Khan",
    at: "Dec 17, 2025 · 06:40 PM", unread: false, link: { label: "View Reviews", href: "/advocate/reviews" },
  },
  {
    id: "earnings-dec-18", tab: "updates", icon: "wallet", title: "Earnings Updated", text: "You received PKR 15,000 for a Family Law consultation.",
    at: "Dec 18, 2025 · 11:30 AM", unread: false, link: { label: "View Earnings", href: "/advocate/earnings" },
  },
];

export const NOTIFICATIONS: Notification[] = [...requests, ...messages, ...updates];
