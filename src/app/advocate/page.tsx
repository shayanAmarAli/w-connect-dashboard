import type { Metadata } from "next";
import { isUpcoming } from "@/components/dashboard/consultation-status";
import { EarningsSnapshot } from "@/components/dashboard/earnings-charts";
import { ProfileCard, RecentCases, StatRow, UpcomingAppointments } from "@/components/dashboard/home";
import { PageBanner, QuickActions } from "@/components/dashboard/ui";
import { CalendarMonthIcon, ChatIcon, DescriptionIcon, ScheduleIcon } from "@/components/icons";
import { getAssignedConsultations, getAssignedMatters, getOwnListing, getWalletBalance } from "@/lib/api/practice";
import { shellCounts } from "@/lib/api/shell";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard — WakeelConnect" };

// Advocate dashboard home (screen 31): stats, upcoming appointments and recent cases, with the profile, quick actions and
// an earnings snapshot in the right rail. Each section loads on its own: one failed read shows "—" or a note in its own
// section instead of failing the page.
export default async function AdvocateDashboardPage() {
  const [user, consultations, matters, listing, balance, counts] = await Promise.all([
    requireUser("lawyer"),
    getAssignedConsultations().catch(() => null),
    getAssignedMatters().catch(() => null),
    getOwnListing().catch(() => undefined),
    getWalletBalance().catch(() => null),
    shellCounts("lawyer"),
  ]);
  const name = user.name ?? "Advocate";
  const clients = consultations && matters ? new Set([...consultations.map((c) => c.clientName), ...matters.map((m) => m.clientName)]).size : null;
  const upcoming = consultations && consultations.filter(isUpcoming).toSorted((a, b) => a.scheduledAt.localeCompare(b.scheduledAt)).slice(0, 3);
  const recent = matters && matters.toSorted((a, b) => b.openedAt.localeCompare(a.openedAt)).slice(0, 3);

  return (
    <>
      <PageBanner crumb="Advocate Dashboard" title={`Welcome back, ${name}!`} subtitle="Here's what's happening with your practice today." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <StatRow stats={{ appointments: consultations?.length ?? null, activeCases: matters?.filter((m) => m.status === "active").length ?? null, balancePkr: balance, rating: listing?.rating ?? null }} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <UpcomingAppointments appointments={upcoming} />
            <RecentCases matters={recent} />
          </div>
          <div className="flex flex-col gap-5">
            <ProfileCard name={name} photoUrl={user.photoUrl} clients={clients} listing={listing && { rating: listing.rating, years: listing.years, verified: listing.verified }} />
            <QuickActions
              items={[
                { label: "Manage Appointments", href: "/advocate/appointments", icon: <CalendarMonthIcon size={24} /> },
                { label: "View Cases", href: "/advocate/cases", icon: <DescriptionIcon size={24} /> },
                { label: counts.messages ? `Messages (${counts.messages})` : "Messages", href: "/advocate/messages", icon: <ChatIcon size={24} /> },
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
