import type { Metadata } from "next";
import { TipsCard } from "@/components/dashboard/ui";
import { BookingForm, UpcomingAppointmentsLink } from "@/components/dashboard/booking";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { CalendarMonthIcon } from "@/components/icons";
import { monthsAround } from "@/components/dashboard/calendar-data";
import { getAvailability } from "@/lib/api/practice";
import { pktDay } from "@/lib/format";

export const metadata: Metadata = { title: "Consultation Booking — WakeelConnect" };

// Consultation Booking (screen 45): the booking form beside the available-schedule calendar, then a link to Appointments,
// tips and help.
export default async function ConsultationBookingPage() {
  const windows = await getAvailability();
  const today = pktDay(new Date().toISOString());
  return (
    <>
      <PageBanner
        crumb="Consultation Booking"
        parents={[{ label: "Appointments", href: "/advocate/appointments" }]}
        icon={<CalendarMonthIcon size={38} />}
        title="Consultation Booking"
        subtitle="Book a new consultation with your clients."
      />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <BookingForm windows={windows} months={monthsAround(today, 0, 1)} today={today} />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
          <UpcomingAppointmentsLink />
          <TipsCard
            title="Quick Tips"
            tips={["Book at least 24 hours in advance.", "Choose suitable time slots for better availability.", "You can reschedule or cancel appointments anytime."]}
          />
          <NeedHelpCard />
        </div>
      </div>
    </>
  );
}
