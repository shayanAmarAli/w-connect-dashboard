import type { Metadata } from "next";
import { AvailabilityEditor } from "@/components/dashboard/availability";
import { monthsAround } from "@/components/dashboard/calendar-data";
import { PageBanner } from "@/components/dashboard/ui";
import { CalendarMonthIcon } from "@/components/icons";
import { getAvailability } from "@/lib/api/practice";
import { pktDay } from "@/lib/format";

export const metadata: Metadata = { title: "Availability & Working Hours — WakeelConnect" };

// Availability & Working Hours (screen 41; the one availability page, design-variants B1): weekly hours, an availability
// calendar, consultation slots, unavailable dates and tips.
export default async function AvailabilityPage() {
  const windows = await getAvailability();
  const today = pktDay(new Date().toISOString());
  return (
    <>
      <PageBanner crumb="Availability" icon={<CalendarMonthIcon size={38} />} title="Availability & Working Hours" subtitle="Set your consultation schedule and manage your availability." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <AvailabilityEditor windows={windows} months={monthsAround(today, 0, 2)} today={today} />
      </div>
    </>
  );
}
