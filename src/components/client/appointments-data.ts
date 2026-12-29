import { CLIENT_APPOINTMENTS, type ClientAppointment } from "./client-data";

// Client appointment groups for the home (12), My Appointments (15) and Consultations (16). Upcoming is soonest first;
// the others are most recent first. Kept out of the "use client" components so server pages can call them.
const newestFirst = (a: ClientAppointment, b: ClientAppointment) => b.date.localeCompare(a.date);

export const UPCOMING = CLIENT_APPOINTMENTS.filter((a) => a.status === "Confirmed").sort((a, b) => a.date.localeCompare(b.date));
export const PAST = CLIENT_APPOINTMENTS.filter((a) => a.status === "Completed").sort(newestFirst);
export const CANCELLED = CLIENT_APPOINTMENTS.filter((a) => a.status === "Cancelled").sort(newestFirst);

export const NEXT_APPOINTMENT: ClientAppointment | undefined = UPCOMING[0];

export const modeLabel = (a: ClientAppointment) => (a.mode === "Video Call" ? "Online Consultation" : "In-Person Consultation");
