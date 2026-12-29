// Sample appointments for advocate "Ayesha Khan" until there is an API. One list feeds the dashboard home, Appointments
// (screen 35) and Appointment Details (42), so the same appointment never shows different data. The mockups contradict
// each other on names, dates and cases; these values follow the most common version. Clients come from sample-data.ts.
import { type Client, CLIENTS } from "./sample-data";

export type Status = "Confirmed" | "Pending" | "Completed" | "Cancelled";

export type Appointment = {
  id: string;
  client: Client;
  area: string;
  date: string; // yyyy-mm-dd, a calendar date (no time zone)
  start: string;
  end: string;
  minutes: number;
  mode: "Video Call" | "In-Person";
  status: Status;
  bookedAt: string;
  confirmedAt?: string;
  caseId?: string; // a case in sample-data.ts
};

const client = (id: string) => {
  const c = CLIENTS.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown sample client ${id}`);
  return c;
};
const SARA = client("sara-ahmed");
const USMAN = client("usman-ali");

export const APPOINTMENTS: Appointment[] = [
  {
    id: "apt-1020", client: USMAN, area: "Property Law", date: "2025-12-20", start: "10:00 AM", end: "10:30 AM", minutes: 30, mode: "Video Call",
    status: "Confirmed", bookedAt: "Dec 15, 2025 · 11:20 AM", confirmedAt: "Dec 15, 2025 · 11:45 AM",
    caseId: "wc-2025-1024",
  },
  {
    id: "apt-1022", client: SARA, area: "Family Law", date: "2025-12-22", start: "02:00 PM", end: "02:30 PM", minutes: 30, mode: "Video Call",
    status: "Confirmed", bookedAt: "Dec 16, 2025 · 09:40 AM", confirmedAt: "Dec 16, 2025 · 10:05 AM",
    caseId: "wc-2025-1023",
  },
  {
    id: "apt-1024", client: client("zain-ul-abedin"),
    area: "Consumer Rights", date: "2025-12-24", start: "04:00 PM", end: "04:30 PM", minutes: 30, mode: "Video Call", status: "Pending", bookedAt: "Dec 18, 2025 · 03:30 PM",
  },
  {
    id: "apt-1014", client: SARA, area: "Family Law", date: "2025-12-14", start: "03:00 PM", end: "03:30 PM", minutes: 30, mode: "Video Call",
    status: "Completed", bookedAt: "Dec 10, 2025 · 06:10 PM", confirmedAt: "Dec 10, 2025 · 06:30 PM",
  },
  {
    id: "apt-1010", client: client("fatima-noor"),
    area: "Legal Brief Review", date: "2025-12-10", start: "11:00 AM", end: "11:30 AM", minutes: 30, mode: "In-Person",
    status: "Completed", bookedAt: "Dec 06, 2025 · 02:15 PM", confirmedAt: "Dec 06, 2025 · 03:00 PM",
  },
  {
    id: "apt-1005", client: USMAN, area: "Property Law", date: "2025-12-05", start: "10:00 AM", end: "10:30 AM", minutes: 30, mode: "Video Call",
    status: "Completed", bookedAt: "Dec 01, 2025 · 08:50 PM", confirmedAt: "Dec 02, 2025 · 09:10 AM",
  },
  {
    id: "apt-1128", client: client("hina-khan"),
    area: "Land Ownership", date: "2025-11-28", start: "12:00 PM", end: "12:30 PM", minutes: 30, mode: "In-Person",
    status: "Completed", bookedAt: "Nov 24, 2025 · 10:00 AM", confirmedAt: "Nov 24, 2025 · 10:40 AM",
  },
  {
    id: "apt-1018", client: client("bilal-ahmed"),
    area: "Civil Law", date: "2025-12-18", start: "05:00 PM", end: "05:30 PM", minutes: 30, mode: "Video Call", status: "Cancelled", bookedAt: "Dec 13, 2025 · 01:25 PM",
  },
];

export const isUpcoming = (a: Appointment) => a.status === "Confirmed" || a.status === "Pending";

// Upcoming soonest first; past appointments most recent first.
export const UPCOMING = APPOINTMENTS.filter(isUpcoming).sort((a, b) => a.date.localeCompare(b.date));

export function findAppointment(id: string) {
  return APPOINTMENTS.find((a) => a.id === id);
}

// Calendar-date parts, formatted in UTC so the day never shifts with the server's or viewer's time zone.
export function dateParts(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...o }).format(d);
  return { month: f({ month: "short" }), day: f({ day: "numeric" }), weekday: f({ weekday: "short" }), long: f({ month: "short", day: "2-digit", year: "numeric" }) };
}
