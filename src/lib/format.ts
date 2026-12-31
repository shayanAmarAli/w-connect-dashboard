// Display helpers for API values. Timestamps arrive as UTC instants and always render in Pakistan time; money is whole PKR.

const PKT = "Asia/Karachi";

const fmt = (iso: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: PKT, ...options }).format(new Date(iso));

/** "Dec 16, 2025" */
export const formatDate = (iso: string) => fmt(iso, { month: "short", day: "2-digit", year: "numeric" });

/** "10:30 AM" */
export const formatTime = (iso: string) => fmt(iso, { hour: "2-digit", minute: "2-digit" });

/** "Dec 16, 2025 • 10:30 AM", the mockups' date-and-time form. */
export const formatDateTime = (iso: string) => `${formatDate(iso)} • ${formatTime(iso)}`;

/** "2025-12-16": the PKT calendar day of an instant, for grouping and comparing days. */
export const pktDay = (iso: string) => fmt(iso, { year: "numeric", month: "2-digit", day: "2-digit" }).replace(/(\d+)\/(\d+)\/(\d+)/, "$3-$1-$2");

/** "PKR 12,000" */
export const formatPkr = (amount: number) => `PKR ${amount.toLocaleString("en-US")}`;

/** "5 min ago", "3 hours ago", "2 days ago", then the date. */
export function timeAgo(iso: string, now = Date.now()) {
  const minutes = Math.round((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatDate(iso);
}
