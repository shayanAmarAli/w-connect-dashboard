"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowForwardIcon,
  CalendarMonthIcon,
  CallIcon,
  DescriptionIcon,
  EditIcon,
  HeadsetMicIcon,
  ImageIcon,
  LanguageIcon,
  LocationOnIcon,
  LockIcon,
  MailIcon,
  NotificationsIcon,
  PersonIcon,
  SaveIcon,
  ScheduleIcon,
  SecurityIcon,
  SettingsIcon,
  SmsIcon,
  VerifiedUserIcon,
} from "../icons";
import { SITE } from "../site-url";
import { Avatar, Card, Chip, QuickActions } from "../dashboard/ui";
import { CLIENT_USER } from "./client-data";

// Profile Settings (screen 20, design-variants B3/B4): profile card, four working tabs and Quick Actions tiles (C8). The
// password form lives on Account Security (27); the notification toggles live only in the Notifications tab.

// Same switch as the advocate Settings (dashboard/settings.tsx), copied so this client module doesn't pull the advocate
// sample data into the bundle. A native checkbox inside its label, so the row text names the switch.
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

export const field = "w-full min-w-0 rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20";
const primary = "inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-2.5 font-heading text-sm font-bold whitespace-nowrap text-white hover:bg-brand-deep";
const row = "flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line py-3 last:border-0";

export function ProfileCard() {
  const u = CLIENT_USER;
  return (
    <Card icon={<PersonIcon size={26} />} title="Your Profile">
      <div className="px-5 pt-2 pb-5">
        <div className="flex flex-wrap items-center gap-5">
          <span className="relative shrink-0">
            <Avatar name={u.name} photo={u.photo} size={112} />
            <span aria-hidden className="absolute right-0 bottom-1 flex size-8 items-center justify-center rounded-full border-2 border-white bg-brand text-white">
              <EditIcon size={16} />
            </span>
          </span>
          <div className="min-w-0">
            <p className="font-heading text-xl font-bold text-navy">{u.name}</p>
            <p className="text-[15px] text-body">{u.role}</p>
            <p className="mt-2"><Chip tone="green" icon={<VerifiedUserIcon size={16} />}>Verified Account</Chip></p>
          </div>
        </div>
        <ul className="mt-4 space-y-2 border-t border-line pt-4 text-[15px] text-ink [&_svg]:shrink-0 [&_svg]:text-brand">
          <li className="flex items-center gap-2.5"><CallIcon size={20} />{u.phone}</li>
          <li className="flex items-center gap-2.5 break-all"><MailIcon size={20} />{u.email}</li>
          <li className="flex items-center gap-2.5"><LocationOnIcon size={20} />{u.city}, Pakistan</li>
        </ul>
        {/* shortcut: photo upload has no backend (data-pending); wire Change Photo to the profile API. */}
        <button type="button" data-pending="Photo uploads" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-brand px-4 py-2 font-heading text-sm font-bold text-brand hover:bg-mint">
          <ImageIcon size={18} /> Change Photo
        </button>
      </div>
    </Card>
  );
}

const TABS = [
  { key: "personal", label: "Personal Info", icon: <PersonIcon size={20} /> },
  { key: "security", label: "Security", icon: <LockIcon size={20} /> },
  { key: "notifications", label: "Notifications", icon: <NotificationsIcon size={20} /> },
  { key: "preferences", label: "Preferences", icon: <SettingsIcon size={20} /> },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const CITIES = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta"];

const NOTIFICATIONS = [
  { title: "Email Notifications", text: "Get updates via email", icon: <MailIcon size={22} /> },
  { title: "SMS Notifications", text: "Receive important alerts", icon: <SmsIcon size={22} /> },
  { title: "In-App Notifications", text: "See notifications in your dashboard", icon: <NotificationsIcon size={22} /> },
  { title: "Appointment Reminders", text: "Get reminded before your consultations", icon: <CalendarMonthIcon size={22} /> },
];

function Label({ htmlFor, children, required }: { htmlFor: string; children: React.ReactNode; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[15px] font-medium text-ink">
      {children}
      {required && <span aria-hidden className="text-[#c62828]"> *</span>}
    </label>
  );
}

// Field with a leading icon, as in the mockup's phone, email and city inputs.
function IconField({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-brand">{icon}</span>
      {children}
    </div>
  );
}

function PersonalInfo() {
  const u = CLIENT_USER;
  return (
    // Cancel is a native reset: it puts every field back to its saved value. preventDefault keeps Enter from reloading.
    <form onSubmit={(e) => e.preventDefault()} className="px-5 pt-1 pb-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="profile-name" required>Full Name</Label>
          <input id="profile-name" name="name" required autoComplete="name" defaultValue={u.name} className={field} />
        </div>
        <div>
          <Label htmlFor="profile-phone" required>Phone Number</Label>
          <IconField icon={<CallIcon size={20} />}>
            <input id="profile-phone" name="phone" type="tel" required autoComplete="tel" defaultValue={u.phone} className={`${field} pl-11`} />
          </IconField>
        </div>
        <div>
          <Label htmlFor="profile-email" required>Email Address</Label>
          <IconField icon={<MailIcon size={20} />}>
            <input id="profile-email" name="email" type="email" required autoComplete="email" defaultValue={u.email} className={`${field} pl-11`} />
          </IconField>
        </div>
        <div>
          <Label htmlFor="profile-city">City</Label>
          <IconField icon={<LocationOnIcon size={20} />}>
            <select id="profile-city" name="city" defaultValue={u.city} className={`${field} pl-11`}>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </IconField>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap justify-between gap-3">
        <button type="reset" className="rounded-full bg-mint px-6 py-2.5 font-heading text-sm font-bold text-brand hover:bg-mint-strong">Cancel</button>
        {/* shortcut: profile changes are not saved (no backend, data-pending); make this a submit once the profile API exists. */}
        <button type="button" data-pending="Updating your profile" className={primary}>Update Profile <ArrowForwardIcon size={18} /></button>
      </div>
    </form>
  );
}

function SecurityTab() {
  return (
    <div className="flex flex-wrap items-center gap-4 px-5 pt-1 pb-5">
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-mint text-brand"><SecurityIcon size={30} /></span>
      <p className="min-w-0 flex-1 basis-60 text-[15px] text-ink">Change your password, manage two-factor authentication and review recent activity on your account.</p>
      <Link href="/client/settings/security" className={primary}>Account Security <ArrowForwardIcon size={18} /></Link>
    </div>
  );
}

function NotificationsTab() {
  return (
    <div className="px-5 pb-5">
      <p className="-mt-1 text-sm text-body">Choose what notifications you want to receive.</p>
      <div className="mt-2">
        {NOTIFICATIONS.map((n) => (
          <Toggle key={n.title} className={row}>
            <span className="text-brand">{n.icon}</span>
            <span className="min-w-0 flex-1 basis-40">
              <span className="block font-heading text-[15px] font-bold text-navy">{n.title}</span>
              <span className="block text-[13px] text-body">{n.text}</span>
            </span>
          </Toggle>
        ))}
      </div>
      <div className="mt-4 flex justify-end">
        {/* shortcut: switches work in the page but are not saved (data-pending); wire to the notification settings API. */}
        <button type="button" data-pending="Saving notification preferences" className={primary}><SaveIcon size={18} /> Update Preferences</button>
      </div>
    </div>
  );
}

function PreferencesTab() {
  return (
    <div className="px-5 pt-1 pb-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="pref-language">Language</Label>
          <IconField icon={<LanguageIcon size={20} />}>
            <select id="pref-language" defaultValue="en" className={`${field} pl-11`}>
              <option value="en">English</option>
              <option value="ur">Urdu</option>
            </select>
          </IconField>
        </div>
        <div>
          <Label htmlFor="pref-timezone">Timezone</Label>
          <IconField icon={<ScheduleIcon size={20} />}>
            <select id="pref-timezone" defaultValue="Asia/Karachi" className={`${field} pl-11`}>
              <option value="Asia/Karachi">Pakistan (PKT) - UTC +5</option>
              <option value="Asia/Dubai">Gulf (GST) - UTC +4</option>
              <option value="Europe/London">United Kingdom (GMT) - UTC +0</option>
            </select>
          </IconField>
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        {/* shortcut: language and timezone are not saved (no backend, data-pending); wire to the profile API. */}
        <button type="button" data-pending="Saving preferences" className={primary}><SaveIcon size={18} /> Save Preferences</button>
      </div>
    </div>
  );
}

const PANEL_TITLES: Record<TabKey, string> = {
  personal: "Personal Information",
  security: "Account Security",
  notifications: "Notification Preferences",
  preferences: "Preferences",
};

export function SettingsTabs() {
  const [tab, setTab] = useState<TabKey>("personal");
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  return (
    <div id="personal-info" className="flex min-w-0 scroll-mt-4 flex-col gap-4">
      <div role="group" aria-label="Profile settings sections" className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-white p-1.5 shadow-soft sm:grid-cols-4">
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(t.key)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-[13px] font-semibold sm:flex-row sm:gap-2 sm:px-3 sm:text-sm ${active ? "bg-brand text-white" : "text-ink hover:bg-mint [&_svg]:text-brand"}`}
            >
              {t.icon}
              {t.label}
            </button>
          );
        })}
      </div>
      <Card icon={current.icon} title={PANEL_TITLES[tab]}>
        {tab === "personal" && <PersonalInfo />}
        {tab === "security" && <SecurityTab />}
        {tab === "notifications" && <NotificationsTab />}
        {tab === "preferences" && <PreferencesTab />}
      </Card>
    </div>
  );
}

export function SettingsQuickActions() {
  return (
    <QuickActions
      items={[
        { label: "Update Contact Details", href: "/client/settings#personal-info", icon: <PersonIcon size={26} /> },
        { label: "Manage Documents", href: "/client/documents", icon: <DescriptionIcon size={26} /> },
        { label: "Contact Support", href: "/client/support", icon: <HeadsetMicIcon size={26} /> },
        { label: "Book a Consultation", href: `${SITE}/book-consultation`, icon: <CalendarMonthIcon size={26} /> },
      ]}
    />
  );
}
