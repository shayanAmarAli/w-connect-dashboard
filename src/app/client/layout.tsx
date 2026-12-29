import type { Metadata } from "next";
import { CLIENT_CONVERSATIONS, CLIENT_USER } from "@/components/client/client-data";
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

export const metadata: Metadata = { title: "Client Dashboard — WakeelConnect" };

const NOTIFICATIONS = 2;
const UNREAD = CLIENT_CONVERSATIONS.reduce((n, c) => n + c.unread, 0);

// Client menu, grouped like the advocate menu (design-variants C4). Detail screens open from their parent page:
// Brief Details (14), Payment Details (24), Document Details (26), Account Security (27), support tickets (28, 29).
const GROUPS: SidebarGroup[] = [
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
      { label: "Messages", href: "/client/messages", icon: <ChatIcon size={20} />, badge: UNREAD },
      { label: "Notifications", href: "/client/notifications", icon: <NotificationsIcon size={20} />, badge: NOTIFICATIONS },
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
      <TopBar account={{ name: CLIENT_USER.name, role: CLIENT_USER.role, photo: CLIENT_USER.photo, notifications: NOTIFICATIONS, profileHref: "/client/settings", notificationsHref: "/client/notifications" }} />
      <div className="flex flex-1 flex-col lg:flex-row">
        <DashboardSidebar groups={GROUPS} root="/client" />
        <main className="min-w-0 flex-1 pb-10">{children}</main>
      </div>
      <DashboardFooter />
    </div>
  );
}
