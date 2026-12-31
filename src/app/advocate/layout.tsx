import { Suspense } from "react";
import { DashboardFooter } from "@/components/dashboard/footer";
import { DashboardSidebar, type SidebarGroup } from "@/components/dashboard/sidebar";
import {
  AccountBalanceWalletIcon,
  CalendarMonthIcon,
  ChatIcon,
  DescriptionIcon,
  EventAvailableIcon,
  FolderIcon,
  GroupsIcon,
  HistoryIcon,
  HomeIcon,
  InboxIcon,
  MonitoringIcon,
  NotificationsIcon,
  PaidIcon,
  PersonIcon,
  ScheduleIcon,
  SettingsIcon,
  StarIcon,
  VerifiedUserIcon,
} from "@/components/icons";
import { TopBar } from "@/components/top-bar";
import { shellCounts } from "@/lib/api/shell";
import { requireUser } from "@/lib/session";

// Advocate dashboard shell (screens 31–60): website nav in a full-width top bar with the bell and the signed-in advocate,
// the grouped sidebar, and the slim footer. The user and the badge counts come from the API and stream in; the shell
// renders without them first.
type Badges = { notifications?: number; messages?: number; requests?: number };

// The mockups' sidebar (9 items) has no entry for 10 of the designed screens, so the menu is grouped by task and every
// screen has a home. Detail and flow screens open from their parent page instead of the menu:
//   Appointments → Appointment Details (42), Consultation Booking (45) · Consultation Requests → New Request (53)
//   Clients → Client Details (56), Client Communication (59) · Availability → Add/Edit Slot (57)
//   Payouts → Withdrawal Request (49) → Confirm → Confirmation (50) · Settings → Notification Preferences (52)
const groups = (badges: Badges): SidebarGroup[] => [
  {
    items: [
      { label: "Dashboard", href: "/advocate", icon: <HomeIcon size={20} /> },
      { label: "Reports & Analytics", href: "/advocate/reports", icon: <MonitoringIcon size={20} /> },
    ],
  },
  {
    label: "Practice",
    items: [
      { label: "My Cases", href: "/advocate/cases", icon: <FolderIcon size={20} /> },
      { label: "Clients", href: "/advocate/clients", icon: <GroupsIcon size={20} /> },
      { label: "Consultation Requests", href: "/advocate/requests", icon: <InboxIcon size={20} />, badge: badges.requests },
      { label: "Appointments", href: "/advocate/appointments", icon: <CalendarMonthIcon size={20} /> },
      { label: "Calendar", href: "/advocate/calendar", icon: <EventAvailableIcon size={20} /> },
      { label: "Availability", href: "/advocate/availability", icon: <ScheduleIcon size={20} /> },
    ],
  },
  {
    label: "Communication",
    items: [
      { label: "Messages", href: "/advocate/messages", icon: <ChatIcon size={20} />, badge: badges.messages },
      { label: "Notifications", href: "/advocate/notifications", icon: <NotificationsIcon size={20} />, badge: badges.notifications },
      { label: "Documents", href: "/advocate/documents", icon: <DescriptionIcon size={20} /> },
    ],
  },
  {
    label: "Earnings",
    items: [
      { label: "Earnings", href: "/advocate/earnings", icon: <PaidIcon size={20} /> },
      { label: "Earnings History", href: "/advocate/earnings/history", icon: <HistoryIcon size={20} /> },
      { label: "Payouts", href: "/advocate/payouts", icon: <AccountBalanceWalletIcon size={20} /> },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "My Profile", href: "/advocate/profile", icon: <PersonIcon size={20} /> },
      { label: "Reviews", href: "/advocate/reviews", icon: <StarIcon size={20} /> },
      { label: "Verification", href: "/advocate/verification", icon: <VerifiedUserIcon size={20} /> },
      { label: "Settings", href: "/advocate/settings", icon: <SettingsIcon size={20} /> },
    ],
  },
];

export default function AdvocateLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Suspense fallback={<TopBar />}>
        <AdvocateTopBar />
      </Suspense>
      <div className="flex flex-1 flex-col lg:flex-row">
        <Suspense fallback={<DashboardSidebar groups={groups({})} root="/advocate" />}>
          <AdvocateSidebar />
        </Suspense>
        <main className="min-w-0 flex-1 pb-10">{children}</main>
      </div>
      <DashboardFooter />
    </div>
  );
}

async function AdvocateTopBar() {
  const user = await requireUser("lawyer");
  const { notifications } = await shellCounts("lawyer");
  const account = { name: user.name ?? user.email ?? "Advocate", role: "Advocate", photoUrl: user.photoUrl, notifications: notifications ?? 0, profileHref: "/advocate/profile", notificationsHref: "/advocate/notifications" };
  return <TopBar account={account} />;
}

async function AdvocateSidebar() {
  await requireUser("lawyer");
  return <DashboardSidebar groups={groups(await shellCounts("lawyer"))} root="/advocate" />;
}
