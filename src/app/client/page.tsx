import type { Metadata } from "next";
import { groupConsultations } from "@/components/client/appointments-data";
import { ClientRecentActivity, ClientStatRow, ClientUpcomingAppointment } from "@/components/client/home";
import { NeedHelpCard, PageBanner, QuickActions } from "@/components/dashboard/ui";
import { CalendarMonthIcon, GroupsIcon, MenuBookIcon, NoteAddIcon } from "@/components/icons";
import { SITE } from "@/components/site-url";
import { getMyConsultations, getMyMatters, getMyPayments, getMyProblems } from "@/lib/api/client";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard — WakeelConnect" };

// Client dashboard home (screen 12): welcome hero, counts, quick actions, recent activity, the next appointment and the
// wide help card. Each list loads on its own: one failed read shows "—" or a note instead of failing the page.
export default async function ClientDashboardPage() {
  const soft = <T,>(p: Promise<T>) => p.catch(() => null);
  const [user, consultations, problems, matters, payments] = await Promise.all([requireUser(), soft(getMyConsultations()), soft(getMyProblems()), soft(getMyMatters()), soft(getMyPayments())]);
  const upcoming = consultations && groupConsultations(consultations).upcoming;
  return (
    <>
      <PageBanner crumb="Client Dashboard" title={user.name ? `Welcome back, ${user.name}!` : "Welcome back!"} subtitle="Your trusted legal partner in Pakistan." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <ClientStatRow briefs={problems?.length ?? null} upcoming={upcoming?.length ?? null} unread={matters?.reduce((n, m) => n + m.unread, 0) ?? null} />
        <QuickActions
          items={[
            { label: "Post a Legal Brief", sub: "Get expert advice", href: `${SITE}/post-a-brief`, icon: <NoteAddIcon size={24} /> },
            { label: "Find a Lawyer", sub: "Connect with verified advocates", href: `${SITE}/find-a-lawyer`, icon: <GroupsIcon size={24} /> },
            { label: "Book a Consultation", sub: "In-person or online", href: `${SITE}/find-a-lawyer`, icon: <CalendarMonthIcon size={24} /> },
            { label: "Explore Legal Guides", sub: "Learn & stay informed", href: "/client/guides", icon: <MenuBookIcon size={24} /> },
          ]}
        />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <ClientRecentActivity next={upcoming?.[0]} brief={problems?.[0]} payment={payments?.[0]} incomplete={!upcoming || !problems || !payments} />
          <ClientUpcomingAppointment a={upcoming === null ? null : upcoming[0]} />
        </div>
        <NeedHelpCard />
      </div>
    </>
  );
}
