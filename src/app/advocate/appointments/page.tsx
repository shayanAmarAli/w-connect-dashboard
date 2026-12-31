import type { Metadata } from "next";
import { AppointmentList } from "@/components/dashboard/appointment-list";
import { AppointmentStats, RecentActivity } from "@/components/dashboard/appointments";
import { MySchedule } from "@/components/dashboard/my-schedule";
import { NeedHelpCard, PageBanner, QuickActions } from "@/components/dashboard/ui";
import { BarChartIcon, CalendarMonthIcon, ChatIcon, ScheduleIcon } from "@/components/icons";
import { getAssignedConsultations } from "@/lib/api/practice";
import { pktDay } from "@/lib/format";

export const metadata: Metadata = { title: "Appointments — WakeelConnect" };

// Appointments (screen 35): counts, the filterable list and recent activity, with the month schedule in the right rail.
export default async function AppointmentsPage() {
  const appointments = await getAssignedConsultations();
  return (
    <>
      <PageBanner crumb="Appointments" icon={<CalendarMonthIcon size={38} />} title="Appointments" subtitle="Manage your consultations and bookings." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <AppointmentStats appointments={appointments} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <AppointmentList appointments={appointments} />
            <RecentActivity appointments={appointments} />
          </div>
          <div className="flex flex-col gap-5">
            <MySchedule appointments={appointments.map(({ status, scheduledAt }) => ({ status, scheduledAt }))} today={pktDay(new Date().toISOString())} />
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
