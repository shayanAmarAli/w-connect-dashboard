import type { Metadata } from "next";
import { CalendarSchedule } from "@/components/dashboard/calendar";
import { PageBanner } from "@/components/dashboard/ui";
import { CalendarMonthIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Calendar & Schedule — WakeelConnect" };

// Advocate Calendar & Schedule (screen 54): month/week/day views of consultations, court dates and personal events, with
// the selected day's events in the right rail. Calendar is its own sidebar item, so the breadcrumb has no parent.
export default function CalendarPage() {
  return (
    <>
      <PageBanner crumb="Calendar" icon={<CalendarMonthIcon size={38} />} title="Advocate Calendar & Schedule" subtitle="Manage your consultations, court dates and availability." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <CalendarSchedule />
      </div>
    </>
  );
}
