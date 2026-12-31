import type { Metadata } from "next";
import { CalendarSchedule } from "@/components/dashboard/calendar";
import { type CalendarEvent, monthsAround } from "@/components/dashboard/calendar-data";
import { MODE_LABEL, SLOT_MINUTES, endOf, isCancelled } from "@/components/dashboard/consultation-status";
import { PageBanner } from "@/components/dashboard/ui";
import { CalendarMonthIcon } from "@/components/icons";
import { getAssignedConsultations, getAssignedMatters } from "@/lib/api/practice";
import { formatTime, pktDay } from "@/lib/format";

export const metadata: Metadata = { title: "Calendar & Schedule — WakeelConnect" };

// Advocate Calendar & Schedule (screen 54): month/week/day views of consultations and court dates, with the selected day's
// events in the right rail, from two months back to three ahead. Court dates are each matter's next hearing (MatterView
// carries it, so no per-matter calls). Calendar is its own sidebar item, so the breadcrumb has no parent.
export default async function CalendarPage() {
  const [consultations, matters] = await Promise.all([getAssignedConsultations(), getAssignedMatters()]);
  // [instant, event] pairs, so consultations and hearings sort together by time.
  const events: CalendarEvent[] = [
    // Cancelled consultations are left off the calendar.
    ...consultations.filter((c) => !isCancelled(c)).map((c): [string, CalendarEvent] => [c.scheduledAt, {
      id: c.id, date: pktDay(c.scheduledAt), kind: "consultation", title: "Consultation Session", label: `Consultation with ${c.clientName}`,
      start: formatTime(c.scheduledAt), time: `${formatTime(c.scheduledAt)} – ${formatTime(endOf(c.scheduledAt))} (${SLOT_MINUTES} min)`,
      who: c.clientName, mode: MODE_LABEL[c.mode], status: c.status, href: `/advocate/appointments/${c.id}`,
    }]),
    ...matters.flatMap((m): [string, CalendarEvent][] => m.nextHearingAt ? [[m.nextHearingAt, {
      id: `court-${m.id}`, date: pktDay(m.nextHearingAt), kind: "court", title: "Court Hearing", label: `Court hearing: ${m.title}`,
      start: formatTime(m.nextHearingAt), caseTitle: `${m.title} (${m.clientName})`, where: m.nextHearingVenue ?? undefined, href: `/advocate/cases/${m.id}`,
    }]] : []),
  ].sort((a, b) => a[0].localeCompare(b[0])).map(([, e]) => e);
  const today = pktDay(new Date().toISOString());

  return (
    <>
      <PageBanner crumb="Calendar" icon={<CalendarMonthIcon size={38} />} title="Advocate Calendar & Schedule" subtitle="Manage your consultations, court dates and availability." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <CalendarSchedule events={events} today={today} months={monthsAround(today, 2, 3)} />
      </div>
    </>
  );
}
