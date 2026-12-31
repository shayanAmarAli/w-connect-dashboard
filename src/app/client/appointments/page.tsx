import type { Metadata } from "next";
import { AppointmentSummary, AppointmentTabs, BookConsultationCard } from "@/components/client/appointments";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { groupConsultations } from "@/components/client/appointments-data";
import { EventAvailableIcon } from "@/components/icons";
import { getMyConsultations } from "@/lib/api/client";

export const metadata: Metadata = { title: "My Appointments — WakeelConnect" };

// My Appointments (screen 15): Upcoming / Past / Cancelled tabs, with the summary, help and booking cards in the rail.
export default async function ClientAppointmentsPage() {
  const groups = groupConsultations(await getMyConsultations());
  return (
    <>
      <PageBanner crumb="My Appointments" icon={<EventAvailableIcon size={38} />} title="My Appointments" subtitle="Manage your upcoming and past consultations." />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_420px]">
        <div className="flex min-w-0 flex-col gap-5">
          <AppointmentTabs groups={groups} />
        </div>
        <div className="flex flex-col gap-5">
          <AppointmentSummary groups={groups} />
          <NeedHelpCard />
          <BookConsultationCard title="Book Your Next Consultation" text="Get expert legal advice from verified advocates." />
        </div>
      </div>
    </>
  );
}
