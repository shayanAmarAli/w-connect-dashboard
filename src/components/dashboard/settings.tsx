import Image from "next/image";
import Link from "next/link";
import {
  ArrowForwardIcon,
  BoltIcon,
  CalendarMonthIcon,
  CallIcon,
  ChatIcon,
  CheckCircleIcon,
  DateRangeIcon,
  DeleteIcon,
  DescriptionIcon,
  DownloadIcon,
  EditIcon,
  HistoryIcon,
  InfoIcon,
  LanguageIcon,
  LightbulbIcon,
  LockIcon,
  MailIcon,
  NotificationsIcon,
  PaidIcon,
  PersonIcon,
  SaveIcon,
  ScheduleIcon,
  SettingsIcon,
  ShieldIcon,
  SmsIcon,
  StarIcon,
  VerifiedUserIcon,
  VisibilityIcon,
  WbSunnyIcon,
  WorkIcon,
} from "../icons";
import { UPCOMING, dateParts } from "./appointments-data";
import { CONVERSATIONS } from "./messages-data";
import { DOCUMENTS, findClient } from "./sample-data";
import { Card, ViewAll } from "./ui";

// Settings (screen 40) and Notification Preferences (52, a sub-page of Settings per design-variants B2). Toggles, selects
// and the timing choice are native inputs, so they work without client JS; nothing is saved yet.

// A native checkbox (role="switch") inside its label: the whole row is clickable and the row text is the switch's name.
export function Toggle({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <label className={`relative flex cursor-pointer gap-3 ${className}`}>
      {children}
      <input type="checkbox" role="switch" defaultChecked className="peer sr-only" />
      <span
        aria-hidden
        className="relative ml-auto h-7 w-12 shrink-0 rounded-full bg-[#cfd8d3] transition-colors peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40 after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:after:translate-x-5"
      />
    </label>
  );
}

const field = "w-full min-w-0 rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
const outline = "inline-flex items-center justify-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-2 font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-mint";
const row = "flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line py-3 last:border-0";
// Security and Notifications rows never wrap: icon, text and the control stay on one line and the text wraps instead.
// In a narrow card (container query) the action is a round arrow button; from 480px it is the labelled pill.
const listRow = "flex items-center gap-x-3 border-b border-line py-3 last:border-0";
const arrowButton = "inline-flex size-12 shrink-0 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-brand font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-mint @min-[480px]:size-auto @min-[480px]:px-4 @min-[480px]:py-2";
const arrowLabel = "sr-only @min-[480px]:not-sr-only";

function RowText({ title, text }: { title: string; text: string }) {
  return (
    <span className="min-w-0 flex-1 basis-40">
      <span className="block font-heading text-[15px] font-bold text-navy">{title}</span>
      <span className="block text-[13px] text-body">{text}</span>
    </span>
  );
}

// shortcut: account fields, timezone and language are not saved (no backend); add a save action when the profile API exists.
const ACCOUNT = [
  { id: "display-name", label: "Display Name", value: "Ayesha Khan", type: "text", icon: <PersonIcon size={22} /> },
  { id: "account-email", label: "Email Address", value: "ayesha.khan@wakeelconnect.pk", type: "email", icon: <MailIcon size={22} /> },
  { id: "account-phone", label: "Phone Number", value: "+92 300 1234567", type: "tel", icon: <CallIcon size={22} /> },
];

export function AccountPreferences() {
  const label = "flex w-40 shrink-0 items-center gap-3 text-[15px] font-medium text-ink [&_svg]:text-brand";
  return (
    <Card icon={<PersonIcon size={26} />} title="Account Preferences">
      <div className="px-5 pb-3">
        {ACCOUNT.map((f) => (
          <div key={f.id} className={row}>
            <label htmlFor={f.id} className={label}>{f.icon}{f.label}</label>
            <input id={f.id} type={f.type} defaultValue={f.value} className={`${field} flex-1 basis-48`} />
            {/* A second label for the field: the pencil focuses it, no script needed. */}
            <label htmlFor={f.id} title={`Edit ${f.label.toLowerCase()}`} className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line text-brand hover:bg-mint">
              <EditIcon size={18} />
            </label>
          </div>
        ))}
        <div className={row}>
          <label htmlFor="account-timezone" className={label}><ScheduleIcon size={22} />Timezone</label>
          <select id="account-timezone" defaultValue="Asia/Karachi" className={`${field} flex-1 basis-48`}>
            <option value="Asia/Karachi">Pakistan (PKT) - UTC +5</option>
            <option value="Asia/Dubai">Gulf (GST) - UTC +4</option>
            <option value="Europe/London">United Kingdom (GMT) - UTC +0</option>
          </select>
        </div>
        <div className={row}>
          <label htmlFor="account-language" className={label}><LanguageIcon size={22} />Language</label>
          <select id="account-language" defaultValue="en" className={`${field} flex-1 basis-48`}>
            <option value="en">English</option>
            <option value="ur">Urdu</option>
          </select>
        </div>
      </div>
    </Card>
  );
}

// shortcut: Change Password and View Activity have no backend (data-pending shows a notice) and the 2FA switch is not
// saved; wire them to the auth API.
export function SecuritySettings() {
  return (
    <Card icon={<VerifiedUserIcon size={26} />} title="Security Settings">
      <div className="@container px-5 pb-3">
        <div className={listRow}>
          <LockIcon size={24} className="shrink-0 text-brand" />
          <RowText title="Change Password" text="Keep your account secure" />
          <button type="button" data-pending="Password changes" title="Change Password" className={arrowButton}><span className={arrowLabel}>Change Password</span> <ArrowForwardIcon size={20} /></button>
        </div>
        <Toggle className={listRow}>
          <ShieldIcon size={24} className="shrink-0 text-brand" />
          <RowText title="Two-Factor Authentication" text="Add an extra layer of security" />
        </Toggle>
        <div className={listRow}>
          <HistoryIcon size={24} className="shrink-0 text-brand" />
          <RowText title="Login Activity" text="View your recent logins" />
          <button type="button" data-pending="Account activity" title="View Activity" className={arrowButton}><span className={arrowLabel}>View Activity</span> <ArrowForwardIcon size={20} /></button>
        </div>
      </div>
    </Card>
  );
}

// The four quick switches from screen 40; the full set lives on Notification Preferences (52).
const QUICK_NOTIFICATIONS = [
  { title: "New Consultation Requests", text: "Get notified about new bookings", icon: <CalendarMonthIcon size={22} /> },
  { title: "New Messages", text: "Receive notifications for new messages", icon: <MailIcon size={22} /> },
  { title: "Case Updates", text: "Stay informed about case progress", icon: <WorkIcon size={22} /> },
  { title: "Earnings Alerts", text: "Get notified about payments and withdrawals", icon: <PaidIcon size={22} /> },
];

export function NotificationsCard() {
  return (
    <Card icon={<NotificationsIcon size={26} />} title="Notifications">
      <div className="@container">
        <div className="px-5">
          {QUICK_NOTIFICATIONS.map((n) => (
            <Toggle key={n.title} className={listRow}>
              <span className="shrink-0 text-brand">{n.icon}</span>
              <RowText title={n.title} text={n.text} />
            </Toggle>
          ))}
        </div>
        {/* Narrow card: a full-width footer row with the arrow on the right. From 480px: the inline link. */}
        <Link href="/advocate/settings/notifications" className="flex items-center justify-between gap-1.5 border-t border-line px-5 py-4 font-heading text-sm font-bold text-brand hover:underline @min-[480px]:mx-5 @min-[480px]:mb-4 @min-[480px]:inline-flex @min-[480px]:justify-start @min-[480px]:border-0 @min-[480px]:p-0">
          <span>Manage all <span className="hidden @min-[480px]:inline">notification </span>preferences</span> <ArrowForwardIcon size={18} />
        </Link>
      </div>
    </Card>
  );
}

// shortcut: visibility is not saved and Download Data / Request Deletion have no backend (data-pending shows a notice);
// deletion needs a confirm step.
export function PrivacyData() {
  return (
    <Card icon={<ShieldIcon size={26} />} title="Privacy & Data">
      <div className="px-5 pb-3">
        <div className={row}>
          <VisibilityIcon size={24} className="text-brand" />
          <label htmlFor="profile-visibility" className="min-w-0 flex-1 basis-40">
            <span className="block font-heading text-[15px] font-bold text-navy">Profile Visibility</span>
            <span className="block text-[13px] text-body">Control who can see your profile</span>
          </label>
          <select id="profile-visibility" defaultValue="all" className="rounded-full border-[1.5px] border-line bg-white px-4 py-2 text-sm font-semibold text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/20">
            <option value="all">Visible to all clients</option>
            <option value="clients">Only my clients</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>
        <div className={row}>
          <DescriptionIcon size={24} className="text-brand" />
          <RowText title="Data Download" text="Download your account data" />
          <button type="button" data-pending="Data downloads" className={outline}>Download Data <DownloadIcon size={18} /></button>
        </div>
        <div className={row}>
          <DeleteIcon size={24} className="text-[#c62828]" />
          <RowText title="Delete Account" text="Permanently delete your account" />
          <button type="button" data-pending="Account deletion" className="inline-flex items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#d93636] px-4 py-2 font-heading text-sm font-bold whitespace-nowrap text-[#c62828] hover:bg-[#fdeaea]">
            Request Deletion <DeleteIcon size={18} />
          </button>
        </div>
      </div>
    </Card>
  );
}

export function AboutCard() {
  return (
    <Card icon={<InfoIcon size={26} />} title="About WakeelConnect">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-2 pb-5">
        <dl className="text-[15px] text-ink">
          <div className="flex gap-1.5"><dt>Version</dt><dd>1.0.0</dd></div>
          <div className="flex gap-1.5"><dt>Build:</dt><dd>Dec 15, 2025</dd></div>
        </dl>
        <Image src="/images/wakeel-connect-logo.png" alt="WakeelConnect, Legal Help. Made Easy." width={1186} height={381} sizes="190px" className="h-auto w-[190px]" />
      </div>
    </Card>
  );
}

// —— Notification Preferences (screen 52) ——
// shortcut: channel, category and timing choices are not saved (no backend, data-pending shows a notice); wire Save to the notification settings API.

const CHANNELS = [
  { label: "Email", icon: <MailIcon size={30} /> },
  { label: "SMS", icon: <SmsIcon size={30} /> },
  { label: "In-App", icon: <NotificationsIcon size={30} /> },
  // The mockup shows the official WhatsApp glyph, which needs the brand asset; a chat icon stands in.
  { label: "WhatsApp", icon: <ChatIcon size={30} /> },
];

export function NotificationChannels() {
  return (
    <Card icon={<MailIcon size={26} />} title="Notification Channels">
      <p className="-mt-2 px-5 text-sm text-body">Enable or disable each channel for important updates.</p>
      <div className="grid grid-cols-2 gap-3 px-5 pt-3 pb-5 md:grid-cols-4">
        {CHANNELS.map((c) => (
          <Toggle key={c.label} className="flex-col items-start rounded-xl border border-line bg-[#f7faf8] p-4 hover:border-brand">
            <span className="flex items-center gap-2.5 font-heading text-base font-bold text-navy">
              <span className="text-brand">{c.icon}</span>
              {c.label}
            </span>
          </Toggle>
        ))}
      </div>
    </Card>
  );
}

const CATEGORIES = [
  { title: "Consultation Requests", text: "Get notified when clients book a consultation.", icon: <CalendarMonthIcon size={24} /> },
  { title: "New Messages", text: "Receive alerts for new client messages.", icon: <ChatIcon size={24} /> },
  { title: "Case Updates", text: "Know about case status and updates.", icon: <WorkIcon size={24} /> },
  { title: "Document Sharing", text: "Get notified when files are shared.", icon: <DescriptionIcon size={24} /> },
  { title: "Earnings & Withdrawals", text: "Alerts for payments and withdrawals.", icon: <PaidIcon size={24} /> },
  { title: "Review Notifications", text: "Be notified when clients leave reviews.", icon: <StarIcon size={24} /> },
];

export function NotificationCategories() {
  return (
    <Card icon={<SettingsIcon size={26} />} title="Notification Categories">
      <p className="-mt-2 px-5 text-sm text-body">Select which types of notifications you want to receive.</p>
      <div className="px-5 pt-1 pb-3">
        {CATEGORIES.map((c) => (
          <Toggle key={c.title} className={row}>
            <span className="text-brand">{c.icon}</span>
            <span className="grid min-w-0 flex-1 gap-x-4 sm:grid-cols-[200px_1fr]">
              <span className="font-heading text-[15px] font-bold text-navy">{c.title}</span>
              <span className="text-sm text-body">{c.text}</span>
            </span>
          </Toggle>
        ))}
      </div>
    </Card>
  );
}

const TIMINGS = [
  { value: "instant", label: "Instantly", icon: <BoltIcon size={22} /> },
  { value: "daily", label: "Daily Digest", icon: <WbSunnyIcon size={22} /> },
  { value: "weekly", label: "Weekly Summary", icon: <DateRangeIcon size={22} /> },
];

export function NotificationTiming() {
  return (
    <Card icon={<ScheduleIcon size={26} />} title="Notification Timing">
      <div className="px-5 pb-5">
        <fieldset>
          <legend className="-mt-2 text-sm text-body">Choose when you want to receive non-urgent notifications.</legend>
          <div className="mt-3 flex flex-wrap gap-3">
            {TIMINGS.map((t) => (
              <label key={t.value} className="cursor-pointer">
                <input type="radio" name="notification-timing" value={t.value} defaultChecked={t.value === "instant"} className="peer sr-only" />
                <span className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-line px-5 py-2.5 font-heading text-[15px] font-bold text-navy peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40 [&_svg]:text-brand peer-checked:[&_svg]:text-white">
                  {t.icon} {t.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-5 flex justify-end border-t border-line pt-4">
          <button type="button" data-pending="Saving preferences" className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
            <SaveIcon size={18} /> Save Preferences
          </button>
        </div>
      </div>
    </Card>
  );
}

// Built from the shared sample data so it matches Appointments, Messages, Documents and Earnings. Relative times are sample.
const request = UPCOMING.find((a) => a.status === "Pending");
const lastMessage = CONVERSATIONS[0];
const RECENT = [
  ...(request ? [{
    title: "New Consultation Request",
    text: `${request.area} - ${dateParts(request.date).long} • ${request.start}`,
    at: "2m ago", unread: true, icon: <CalendarMonthIcon size={24} />, tile: "bg-[#e1edff] text-[#2563c9]",
  }] : []),
  {
    title: `New Message from ${findClient(lastMessage.clientId)?.name}`,
    text: lastMessage.messages[lastMessage.messages.length - 1].text,
    at: "1h ago", unread: true, icon: <ChatIcon size={24} />, tile: "bg-[#e2f3e9] text-brand",
  },
  { title: "Document Shared", text: `${DOCUMENTS[0].name} has been shared.`, at: "3h ago", unread: false, icon: <DescriptionIcon size={24} />, tile: "bg-[#efe8ff] text-[#6d3fd1]" },
  // The Dec 15 withdrawal is still Processing on Earnings, so it is not shown as sent.
  { title: "Withdrawal Processing", text: "PKR 50,000 to HBL Bank is being processed.", at: "1d ago", unread: true, icon: <PaidIcon size={24} />, tile: "bg-[#e2f3e9] text-[#14894a]" },
];

export function RecentNotifications() {
  return (
    <Card icon={<NotificationsIcon size={26} />} title="Recent Notifications" action={<ViewAll href="/advocate/notifications" />}>
      <ul className="px-5 pb-2">
        {RECENT.map((n) => (
          <li key={n.title} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
            <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${n.tile}`}>{n.icon}</span>
            <span className="min-w-0 flex-1">
              <span className="block font-heading text-[15px] font-bold text-navy">{n.title}</span>
              <span className="block truncate text-[13px] text-body">{n.text}</span>
            </span>
            <span className="flex shrink-0 items-center gap-2 text-[13px] text-body">
              {n.at}
              <span className={`size-2 rounded-full ${n.unread ? "bg-[#2563c9]" : "bg-[#cfd8d3]"}`} />
              {n.unread && <span className="sr-only">Unread</span>}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function QuickTips() {
  return (
    <Card icon={<LightbulbIcon size={26} />} title="Quick Tips">
      <ul className="space-y-2.5 px-5 pt-1 pb-5 text-[15px] text-ink">
        {["Turn on Email for important updates.", "Use WhatsApp for instant alerts.", "Check notifications regularly to stay updated."].map((t) => (
          <li key={t} className="flex items-center gap-2.5"><CheckCircleIcon size={22} className="shrink-0 text-brand" />{t}</li>
        ))}
      </ul>
    </Card>
  );
}
