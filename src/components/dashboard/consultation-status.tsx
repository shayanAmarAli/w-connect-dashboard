import type { AssignedConsultation, ConsultationStatus } from "@/lib/api/practice";
import { CheckCircleIcon, CloseIcon, HourglassTopIcon } from "../icons";
import { Chip } from "./ui";

// How the advocate screens read a consultation from the API (appointments, calendar, home, clients). Every booking is one
// 30-minute slot. Unpaid bookings stay "requested" until the client pays, then the backend confirms them on its own;
// "completion_requested" means the advocate marked it held and the client hasn't confirmed yet.

export type Appointment = AssignedConsultation;

export const SLOT_MINUTES = 30;

export const MODE_LABEL: Record<Appointment["mode"], string> = { video: "Video Call", phone: "Phone Call", in_person: "In-Person" };

export const isUpcoming = (a: Pick<Appointment, "status">) => a.status === "requested" || a.status === "confirmed";
export const isDone = (a: Pick<Appointment, "status">) => a.status === "completed" || a.status === "completion_requested";
export const isCancelled = (a: Pick<Appointment, "status">) => !isUpcoming(a) && !isDone(a);

export const endOf = (iso: string) => new Date(new Date(iso).getTime() + SLOT_MINUTES * 60_000).toISOString();

const CHIPS: Record<ConsultationStatus, { tone: "green" | "amber" | "blue" | "red"; label: string }> = {
  requested: { tone: "amber", label: "Awaiting Payment" },
  confirmed: { tone: "green", label: "Confirmed" },
  completion_requested: { tone: "amber", label: "Awaiting Client" },
  completed: { tone: "blue", label: "Completed" },
  declined: { tone: "red", label: "Declined" },
  cancelled_by_client: { tone: "red", label: "Cancelled" },
  cancelled_by_lawyer: { tone: "red", label: "Cancelled" },
  no_show: { tone: "red", label: "No-show" },
  expired: { tone: "red", label: "Expired" },
};

export function ConsultationChip({ status }: { status: ConsultationStatus }) {
  const c = CHIPS[status] ?? { tone: "amber", label: status }; // unknown future statuses still render
  const icon = c.tone === "red" ? <CloseIcon size={16} /> : c.tone === "amber" ? <HourglassTopIcon size={16} /> : <CheckCircleIcon size={16} />;
  return <Chip tone={c.tone} icon={icon}>{c.label}</Chip>;
}

/** Date parts of an instant in Pakistan time, for the date tiles. */
export function instantParts(iso: string) {
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", ...o }).format(new Date(iso));
  return { month: f({ month: "short" }), day: f({ day: "numeric" }), weekday: f({ weekday: "short" }), long: f({ month: "short", day: "2-digit", year: "numeric" }) };
}
