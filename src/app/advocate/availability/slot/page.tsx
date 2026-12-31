import type { Metadata } from "next";
import { SlotForm } from "@/components/dashboard/availability";
import { NeedHelpCard, PageBanner, TipsCard } from "@/components/dashboard/ui";
import { CalendarMonthIcon } from "@/components/icons";
import { getAvailability } from "@/lib/api/practice";

export const metadata: Metadata = { title: "Add / Edit Availability Slot — WakeelConnect" };

// Add / Edit Availability Slot (screen 57): the slot form with a live preview, tips and help in the right rail.
// ?day=&start=&end= picks a saved slot to edit; without a match the form adds a new one.
export default async function AvailabilitySlotPage({ searchParams }: PageProps<"/advocate/availability/slot">) {
  const [windows, q] = await Promise.all([getAvailability(), searchParams]);
  const editing = windows.find((w) => String(w.dayOfWeek) === q.day && w.start === q.start && w.end === q.end) ?? null;
  return (
    <>
      <PageBanner
        crumb={editing ? "Edit Slot" : "Add Slot"}
        parents={[{ label: "Availability", href: "/advocate/availability" }]}
        icon={<CalendarMonthIcon size={38} />}
        title="Add / Edit Availability Slot"
        subtitle="Set your consultation time slot for clients."
      />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <SlotForm key={editing ? `${editing.dayOfWeek}-${editing.start}` : "new"} windows={windows} editing={editing}>
          <TipsCard
            title="Your Availability Tips"
            tips={["Keep at least 2–3 slots per week for better bookings.", "Each slot repeats every week.", "You can edit or delete slots anytime."]}
          />
          <NeedHelpCard />
        </SlotForm>
      </div>
    </>
  );
}
