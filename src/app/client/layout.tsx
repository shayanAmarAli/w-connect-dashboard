import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardFooter } from "@/components/dashboard/footer";
import { DashboardSidebar, type SidebarGroup } from "@/components/dashboard/sidebar";
import {
  CalendarMonthIcon,
  ChatIcon,
  DescriptionIcon,
  FavoriteIcon,
  HelpIcon,
  HomeIcon,
  MenuBookIcon,
  NotificationsIcon,
  PaymentsIcon,
  RateReviewIcon,
  SettingsIcon,
  VideocamIcon,
} from "@/components/icons";
import { TopBar } from "@/components/top-bar";
import { shellCounts } from "@/lib/api/shell";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Client Dashboard — WakeelConnect" };

type Badges = { notifications?: number; messages?: number };

// Client menu, grouped like the advocate menu (design-variants C4). Detail screens open from their parent page:
// Brief Details (14), Payment Details (24), Document Details (26), Account Security (27), support tickets (28, 29).
const groups = (badges: Badges): SidebarGroup[] => [
  { items: [{ label: "Dashboard", href: "/client", icon: <HomeIcon size={20} /> }] },
  {
    label: "Legal",
    items: [
      { label: "My Legal Briefs", href: "/client/briefs", icon: <DescriptionIcon size={20} /> },
      { label: "My Appointments", href: "/client/appointments", icon: <CalendarMonthIcon size={20} /> },
      { label: "Consultations", href: "/client/consultations", icon: <VideocamIcon size={20} /> },
      { label: "Favorites", href: "/client/favorites", icon: <FavoriteIcon size={20} /> },
    ],
  },
  {
    label: "Communication",
    items: [
      { label: "Messages", href: "/client/messages", icon: <ChatIcon size={20} />, badge: badges.messages },
      { label: "Notifications", href: "/client/notifications", icon: <NotificationsIcon size={20} />, badge: badges.notifications },
      { label: "My Documents", href: "/client/documents", icon: <DescriptionIcon size={20} /> },
    ],
  },
  { label: "Payments", items: [{ label: "Payment History", href: "/client/payments", icon: <PaymentsIcon size={20} /> }] },
  {
    label: "Learn & Support",
    items: [
      { label: "Legal Guides", href: "/client/guides", icon: <MenuBookIcon size={20} /> },
      { label: "Help & Support", href: "/client/support", icon: <HelpIcon size={20} /> },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Reviews & Ratings", href: "/client/reviews", icon: <RateReviewIcon size={20} /> },
      { label: "Profile Settings", href: "/client/settings", icon: <SettingsIcon size={20} /> },
    ],
  },
];

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Suspense fallback={<TopBar />}>
        <ClientTopBar />
      </Suspense>
      <div className="flex flex-1 flex-col lg:flex-row">
        <Suspense fallback={<DashboardSidebar groups={groups({})} root="/client" />}>
          <ClientSidebar />
        </Suspense>
        <main className="min-w-0 flex-1 pb-10">{children}</main>
      </div>
      <DashboardFooter />
    </div>
  );
}

// Any signed-in user can open the client dashboard: lawyers book and pay as clients too.
async function ClientTopBar() {
  const user = await requireUser();
  const { notifications } = await shellCounts("client");
  const account = { name: user.name ?? user.email ?? "Client", role: "Client", photoUrl: user.photoUrl, notifications: notifications ?? 0, profileHref: "/client/settings", notificationsHref: "/client/notifications" };
  return <TopBar account={account} />;
}

async function ClientSidebar() {
  await requireUser();
  return <DashboardSidebar groups={groups(await shellCounts("client"))} root="/client" />;
}
