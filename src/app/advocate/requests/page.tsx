import type { Metadata } from "next";
import { APPOINTMENTS } from "@/components/dashboard/appointments-data";
import { RequestList } from "@/components/dashboard/requests";
import { PageBanner } from "@/components/dashboard/ui";
import { InboxIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Consultation Requests — WakeelConnect" };

// Consultation Requests (no mockup; design-variants B9): pending appointments, soonest first, each opening its review page.
export default function RequestsPage() {
  const pending = APPOINTMENTS.filter((a) => a.status === "Pending").sort((a, b) => a.date.localeCompare(b.date));
  return (
    <>
      <PageBanner crumb="Consultation Requests" icon={<InboxIcon size={38} />} title="Consultation Requests" subtitle="Review new consultation requests and respond to your clients." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <RequestList requests={pending} />
      </div>
    </>
  );
}
