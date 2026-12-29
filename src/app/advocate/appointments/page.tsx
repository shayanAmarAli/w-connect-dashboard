import type { Metadata } from "next";
import { AppointmentList } from "@/components/dashboard/appointment-list";
import { AppointmentStats, RecentActivity } from "@/components/dashboard/appointments";
import { MySchedule } from "@/components/dashboard/my-schedule";
import { APPOINTMENTS } from "@/components/dashboard/appointments-data";
import { NeedHelpCard, PageBanner, QuickActions } from "@/components/dashboard/ui";
import { BarChartIcon, CalendarMonthIcon, ChatIcon, ScheduleIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Appointments — WakeelConnect" };

// Appointments (screen 35): counts, the filterable list and recent activity, with the month schedule in the right rail.
export default function AppointmentsPage() {
  return (
    <>
      <PageBanner crumb="Appointments" icon={<CalendarMonthIcon size={38} />} title="Appointments" subtitle="Manage your consultations and bookings." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <AppointmentStats />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <AppointmentList appointments={APPOINTMENTS} />
            <RecentActivity />
          </div>
          <div className="flex flex-col gap-5">
            <MySchedule />
            <QuickActions
              items={[
                { label: "Set Availability", href: "/advocate/availability", icon: <CalendarMonthIcon size={24} /> },
                { label: "Manage Bookings", href: "/advocate/calendar", icon: <ScheduleIcon size={24} /> },
                { label: "View Messages", href: "/advocate/messages", icon: <ChatIcon size={24} /> },
                { label: "Earnings Overview", href: "/advocate/earnings", icon: <BarChartIcon size={24} /> },
              ]}
            />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
