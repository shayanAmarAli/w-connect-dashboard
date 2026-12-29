import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { APPOINTMENTS, findAppointment } from "@/components/dashboard/appointments-data";
import { ConsultationDetails, QuickTip, RequestCaseDetails, RequestClient, RequestNotes, TakeAction } from "@/components/dashboard/requests";
import { PageBanner } from "@/components/dashboard/ui";
import { CalendarMonthIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Consultation Request — WakeelConnect" };

// Only pending appointments are requests; any other id is a 404.
export function generateStaticParams() {
  return APPOINTMENTS.filter((a) => a.status === "Pending").map((a) => ({ id: a.id }));
}

// New Consultation Request (screen 53).
export default async function RequestDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const a = findAppointment((await params).id);
  if (!a || a.status !== "Pending") notFound();

  return (
    <>
      <PageBanner
        crumb="Request Details"
        parents={[{ label: "Consultation Requests", href: "/advocate/requests" }]}
        icon={<CalendarMonthIcon size={38} />}
        title="New Consultation Request"
        subtitle="A client has requested a consultation. Please review the details and take action."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_440px]">
        <div className="flex min-w-0 flex-col gap-5">
          <RequestClient a={a} />
          <ConsultationDetails a={a} />
          <RequestCaseDetails a={a} />
        </div>
        <div className="flex flex-col gap-5">
          <TakeAction />
          <RequestNotes />
          <QuickTip />
        </div>
      </div>
    </>
  );
}
