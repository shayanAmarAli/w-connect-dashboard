import type { Metadata } from "next";
import { SlotForm } from "@/components/dashboard/availability";
import { TipsCard } from "@/components/dashboard/ui";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { CalendarMonthIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Add / Edit Availability Slot — WakeelConnect" };

// Add / Edit Availability Slot (screen 57): the slot form with a live preview, tips and help in the right rail.
export default function AvailabilitySlotPage() {
  return (
    <>
      <PageBanner
        crumb="Add Slot"
        parents={[{ label: "Availability", href: "/advocate/availability" }]}
        icon={<CalendarMonthIcon size={38} />}
        title="Add / Edit Availability Slot"
        subtitle="Set your consultation time slot for clients."
      />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <SlotForm>
          <TipsCard
            title="Your Availability Tips"
            tips={["Keep at least 2–3 slots per week for better bookings.", "Choose a duration that matches your consultation style.", "You can edit or delete slots anytime."]}
          />
          <NeedHelpCard />
        </SlotForm>
      </div>
    </>
  );
}
