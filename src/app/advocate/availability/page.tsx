import type { Metadata } from "next";
import { AvailabilityEditor } from "@/components/dashboard/availability";
import { PageBanner } from "@/components/dashboard/ui";
import { CalendarMonthIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Availability & Working Hours — WakeelConnect" };

// Availability & Working Hours (screen 41; the one availability page, design-variants B1): weekly hours, an availability
// calendar, consultation slots, unavailable dates and tips.
export default function AvailabilityPage() {
  return (
    <>
      <PageBanner crumb="Availability" icon={<CalendarMonthIcon size={38} />} title="Availability & Working Hours" subtitle="Set your consultation schedule and manage your availability." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <AvailabilityEditor />
      </div>
    </>
  );
}
