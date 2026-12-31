"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import type { User } from "@/lib/api/types";
import {
  ArrowForwardIcon,
  CalendarMonthIcon,
  CallIcon,
  DescriptionIcon,
  EditIcon,
  HeadsetMicIcon,
  ImageIcon,
  LanguageIcon,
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
import { Card, Chip, QuickActions } from "../dashboard/ui";
import { PersonPhoto } from "../person-photo";
import { reach } from "../reach";
import { resendVerification, updateProfile, uploadPhoto } from "./client-actions";

// Profile Settings (screen 20, design-variants B3/B4): profile card, four tabs and Quick Actions tiles (C8). The profile,
// photo and email verification use the account API (GET /me, PUT /me/profile, POST /me/photo); the password lives on
// Account Security (27). The mockup's City field is left out: the account has no city. Notification and language
// preferences have no backend yet and carry data-pending.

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

export type Profile = Pick<User, "name" | "email" | "mobile" | "photoUrl" | "emailVerified">;

/** The verified-email chip, with a resend link while it isn't verified. */
export function EmailStatus({ verified }: { verified?: boolean }) {
  const [note, setNote] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (verified !== false) return <Chip tone="green" icon={<VerifiedUserIcon size={16} />}>Email Verified</Chip>;
  return (
    <span className="flex flex-col items-start gap-1">
      <Chip tone="amber">Email not verified</Chip>
      <button
        type="button"
        disabled={pending}
        onClick={() => start(async () => {
          const r = await reach(resendVerification());
          setNote("error" in r ? r.error : "We sent you a new verification link.");
        })}
        className="text-[13px] font-semibold text-brand hover:underline disabled:opacity-60"
      >
        {pending ? "Sending…" : "Resend verification email"}
      </button>
      {note && <span role="status" className="text-[13px] text-body">{note}</span>}
    </span>
  );
}

export function ProfileCard({ user: u }: { user: Profile }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const name = u.name ?? "Your name";

  function upload(file: File | undefined) {
    if (!file) return;
    const form = new FormData();
    form.set("file", file);
    setError(null);
    start(async () => {
      const result = await reach(uploadPhoto(form));
      if (result) setError(result.error);
    });
  }

  return (
    <Card icon={<PersonIcon size={26} />} title="Your Profile">
      <div className="px-5 pt-2 pb-5">
        <div className="flex flex-wrap items-center gap-5">
          <span className="relative shrink-0">
            <PersonPhoto name={name} photoUrl={u.photoUrl} px={112} className="size-28 rounded-full" />
            <span aria-hidden className="absolute right-0 bottom-1 flex size-8 items-center justify-center rounded-full border-2 border-white bg-brand text-white">
              <EditIcon size={16} />
            </span>
          </span>
          <div className="min-w-0">
            <p className="font-heading text-xl font-bold text-navy">{name}</p>
            <p className="text-[15px] text-body">Client</p>
            <div className="mt-2"><EmailStatus verified={u.emailVerified} /></div>
          </div>
        </div>
        <ul className="mt-4 space-y-2 border-t border-line pt-4 text-[15px] text-ink [&_svg]:shrink-0 [&_svg]:text-brand">
          <li className="flex items-center gap-2.5"><CallIcon size={20} />{u.mobile ?? "No mobile number yet"}</li>
          <li className="flex items-center gap-2.5 break-all"><MailIcon size={20} />{u.email ?? "No email yet"}</li>
        </ul>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic" className="sr-only" aria-label="Choose a profile photo" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" disabled={pending} onClick={() => input.current?.click()} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-brand px-4 py-2 font-heading text-sm font-bold text-brand hover:bg-mint disabled:opacity-60">
          <ImageIcon size={18} /> {pending ? "Uploading…" : "Change Photo"}
        </button>
        {error && <p role="alert" className="mt-2 text-sm font-medium text-[#c62828]">{error}</p>}
        <p className="mt-2 text-center text-[13px] text-body">JPG, PNG, WebP or HEIC, up to 10 MB.</p>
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

function PersonalInfo({ user: u }: { user: Profile }) {
  const [message, setMessage] = useState<{ error?: string; ok?: string } | null>(null);
  const [pending, start] = useTransition();

  // onSubmit rather than <form action>, which would clear the fields when the save fails.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "");
    setMessage(null);
    start(async () => {
      const result = await reach(updateProfile({ fullName: get("name"), email: get("email"), mobile: get("phone") }));
      setMessage(result ?? { ok: get("email").trim().toLowerCase() !== u.email ? "Profile updated. Check your inbox to verify your new email." : "Profile updated." });
    });
  }

  return (
    // Cancel is a native reset: it puts every field back to its saved value.
    <form onSubmit={submit} onReset={() => setMessage(null)} className="px-5 pt-1 pb-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="profile-name" required>Full Name</Label>
          <input id="profile-name" name="name" required maxLength={100} autoComplete="name" defaultValue={u.name ?? ""} className={field} />
        </div>
        <div>
          <Label htmlFor="profile-phone" required>Mobile Number</Label>
          <IconField icon={<CallIcon size={20} />}>
            <input id="profile-phone" name="phone" type="tel" required autoComplete="tel" placeholder="0300 1234567" defaultValue={u.mobile ?? ""} className={`${field} pl-11`} />
          </IconField>
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="profile-email" required>Email Address</Label>
          <IconField icon={<MailIcon size={20} />}>
            <input id="profile-email" name="email" type="email" required autoComplete="email" defaultValue={u.email ?? ""} className={`${field} pl-11`} />
          </IconField>
          <p className="mt-1.5 text-[13px] text-body">Changing your email sends a new verification link to the new address.</p>
        </div>
      </div>
      {message && (
        <p role={message.error ? "alert" : "status"} className={`mt-4 rounded-xl px-3 py-2 text-sm font-medium ${message.error ? "bg-[#fdecec] text-[#c62828]" : "bg-mint text-brand"}`}>
          {message.error ?? message.ok}
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-between gap-3">
        <button type="reset" className="rounded-full bg-mint px-6 py-2.5 font-heading text-sm font-bold text-brand hover:bg-mint-strong">Cancel</button>
        <button type="submit" disabled={pending} className={`${primary} disabled:opacity-60`}>{pending ? "Saving…" : "Update Profile"} <ArrowForwardIcon size={18} /></button>
      </div>
    </form>
  );
}

function SecurityTab() {
  return (
    <div className="flex flex-wrap items-center gap-4 px-5 pt-1 pb-5">
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-mint text-brand"><SecurityIcon size={30} /></span>
      <p className="min-w-0 flex-1 basis-60 text-[15px] text-ink">Change your password and review the security of your account.</p>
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

export function SettingsTabs({ user }: { user: Profile }) {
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
        {tab === "personal" && <PersonalInfo user={user} />}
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
        { label: "Book a Consultation", href: `${SITE}/find-a-lawyer`, icon: <CalendarMonthIcon size={26} /> },
      ]}
    />
  );
}
