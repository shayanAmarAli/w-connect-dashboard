import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppointmentActions } from "@/components/dashboard/appointment-actions";
import { AppointmentNotes, AppointmentOverview, AppointmentTimeline, ClientInformation } from "@/components/dashboard/appointments";
import { ConsultationChip } from "@/components/dashboard/consultation-status";
import { PageBanner } from "@/components/dashboard/ui";
import { CalendarMonthIcon } from "@/components/icons";
import { getAssignedConsultations } from "@/lib/api/practice";

export const metadata: Metadata = { title: "Appointment Details — WakeelConnect" };

// Appointment Details (screen 42). The backend has no single-consultation read for advocates, so this picks the row from
// the assigned list; an id that isn't one of the advocate's consultations is a 404.
export default async function AppointmentDetailsPage({ params }: PageProps<"/advocate/appointments/[id]">) {
  const { id } = await params;
  const a = (await getAssignedConsultations()).find((c) => c.id === id);
  if (!a) notFound();

  return (
    <>
      <PageBanner
        crumb="Appointment Details"
        parents={[{ label: "Appointments", href: "/advocate/appointments" }]}
        icon={<CalendarMonthIcon size={38} />}
        title="Appointment Details"
        subtitle="View and manage your client appointment."
        badge={<span className="inline-flex rounded-full bg-white p-1 shadow-soft"><ConsultationChip status={a.status} /></span>}
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_460px]">
        <div className="flex min-w-0 flex-col gap-5">
          <AppointmentOverview a={a} />
          <ClientInformation a={a} />
          <AppointmentTimeline a={a} />
        </div>
        <div className="flex flex-col gap-5">
          <AppointmentActions a={{ id: a.id, status: a.status, mode: a.mode }} />
          <AppointmentNotes />
        </div>
      </div>
    </>
  );
}
