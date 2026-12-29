import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppointmentActions, AppointmentNotes, AppointmentOverview, AppointmentTimeline, CaseDetails, ClientInformation } from "@/components/dashboard/appointments";
import { APPOINTMENTS, findAppointment } from "@/components/dashboard/appointments-data";
import { PageBanner, StatusChip } from "@/components/dashboard/ui";
import { CalendarMonthIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Appointment Details — WakeelConnect" };

// Every sample appointment gets a prerendered page; other ids are a 404.
export function generateStaticParams() {
  return APPOINTMENTS.map((a) => ({ id: a.id }));
}

// Appointment Details (screen 42).
export default async function AppointmentDetailsPage({ params }: PageProps<"/advocate/appointments/[id]">) {
  const a = findAppointment((await params).id);
  if (!a) notFound();

  return (
    <>
      <PageBanner
        crumb="Appointment Details"
        parents={[{ label: "Appointments", href: "/advocate/appointments" }]}
        icon={<CalendarMonthIcon size={38} />}
        title="Appointment Details"
        subtitle="View and manage your client appointment."
        badge={<span className="inline-flex rounded-full bg-white p-1 shadow-soft"><StatusChip status={a.status} /></span>}
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_460px]">
        <div className="flex min-w-0 flex-col gap-5">
          <AppointmentOverview a={a} />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ClientInformation a={a} />
            <CaseDetails a={a} />
          </div>
          <AppointmentTimeline a={a} />
        </div>
        <div className="flex flex-col gap-5">
          <AppointmentActions a={a} />
          <AppointmentNotes />
        </div>
      </div>
    </>
  );
}
