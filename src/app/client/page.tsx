import type { Metadata } from "next";
import { ClientRecentActivity, ClientStatRow, ClientUpcomingAppointment } from "@/components/client/home";
import { NeedHelpCard, PageBanner, QuickActions } from "@/components/dashboard/ui";
import { CalendarMonthIcon, GroupsIcon, MenuBookIcon, NoteAddIcon } from "@/components/icons";
import { SITE } from "@/components/site-url";

export const metadata: Metadata = { title: "Dashboard — WakeelConnect" };

// Client dashboard home (screen 12): welcome hero, counts, quick actions, recent activity, the next appointment and the
// wide help card.
export default function ClientDashboardPage() {
  return (
    <>
      <PageBanner crumb="Client Dashboard" title="Welcome back, Hassan Raza!" subtitle="Your trusted legal partner in Pakistan." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <ClientStatRow />
        <QuickActions
          items={[
            { label: "Post a Legal Brief", sub: "Get expert advice", href: `${SITE}/post-a-brief`, icon: <NoteAddIcon size={24} /> },
            { label: "Find a Lawyer", sub: "Connect with verified advocates", href: `${SITE}/find-a-lawyer`, icon: <GroupsIcon size={24} /> },
            { label: "Book a Consultation", sub: "In-person or online", href: `${SITE}/book-consultation`, icon: <CalendarMonthIcon size={24} /> },
            { label: "Explore Legal Guides", sub: "Learn & stay informed", href: "/client/guides", icon: <MenuBookIcon size={24} /> },
          ]}
        />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <ClientRecentActivity />
          <ClientUpcomingAppointment />
        </div>
        <NeedHelpCard />
      </div>
    </>
  );
}
