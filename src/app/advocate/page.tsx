import type { Metadata } from "next";
import { EarningsSnapshot } from "@/components/dashboard/earnings-charts";
import { ProfileCard, RecentCases, StatRow, UpcomingAppointments } from "@/components/dashboard/home";
import { PageBanner, QuickActions } from "@/components/dashboard/ui";
import { CalendarMonthIcon, ChatIcon, DescriptionIcon, ScheduleIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Dashboard — WakeelConnect" };

// Advocate dashboard home (screen 31): stats, today's appointments and recent cases, with the profile, quick actions and
// an earnings snapshot in the right rail.
export default function AdvocateDashboardPage() {
  return (
    <>
      <PageBanner crumb="Advocate Dashboard" title="Welcome back, Ayesha Khan!" subtitle="Here's what's happening with your practice today." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <StatRow />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <UpcomingAppointments />
            <RecentCases />
          </div>
          <div className="flex flex-col gap-5">
            <ProfileCard name="Ayesha Khan" photo="/images/people/ayesha-khan.webp" />
            <QuickActions
              items={[
                { label: "Manage Appointments", href: "/advocate/appointments", icon: <CalendarMonthIcon size={24} /> },
                { label: "View Cases", href: "/advocate/cases", icon: <DescriptionIcon size={24} /> },
                { label: "Messages (3)", href: "/advocate/messages", icon: <ChatIcon size={24} /> },
                { label: "Update Availability", href: "/advocate/availability", icon: <ScheduleIcon size={24} /> },
              ]}
            />
            <EarningsSnapshot />
          </div>
        </div>
      </div>
    </>
  );
}
