import type { Metadata } from "next";
import { BookConsultationCard, NeedDocuments, NextConsultation, PastConsultations } from "@/components/client/appointments";
import { PageBanner, TipsCard } from "@/components/dashboard/ui";
import { groupConsultations } from "@/components/client/appointments-data";
import { VideocamIcon } from "@/components/icons";
import { getMyConsultations } from "@/lib/api/client";

export const metadata: Metadata = { title: "Consultations — WakeelConnect" };

// Consultations (screen 16): the next consultation and past ones, with documents, tips and booking in the rail.
export default async function ClientConsultationsPage() {
  const { upcoming, past } = groupConsultations(await getMyConsultations());
  return (
    <>
      <PageBanner crumb="Consultations" icon={<VideocamIcon size={38} />} title="Consultations" subtitle="Join your online legal consultations and access shared case information." />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_420px]">
        <div className="flex min-w-0 flex-col gap-5">
          <NextConsultation a={upcoming[0]} />
          <PastConsultations past={past} />
        </div>
        <div className="flex flex-col gap-5">
          <NeedDocuments />
          <TipsCard title="Consultation Tips" tips={["Be ready with your case details.", "Keep relevant documents handy.", "Ensure a stable internet connection."]} />
          <BookConsultationCard title="Book a New Consultation" text="Get expert advice from verified lawyers." />
        </div>
      </div>
    </>
  );
}
