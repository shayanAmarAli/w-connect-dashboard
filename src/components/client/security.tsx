"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowForwardIcon,
  CallIcon,
  CheckCircleIcon,
  EditIcon,
  HistoryIcon,
  LocationOnIcon,
  LockIcon,
  MailIcon,
  NotificationsIcon,
  PersonIcon,
  RefreshIcon,
  ShieldIcon,
  SmartphoneIcon,
  VerifiedIcon,
  VerifiedUserIcon,
  VisibilityIcon,
  VisibilityOffIcon,
} from "../icons";
import { Avatar, Card, Chip } from "../dashboard/ui";
import { CLIENT_USER } from "./client-data";
import { Toggle, field } from "./settings";

// Account Security (screen 27, design-variants B3): profile summary, security score, password, 2FA and activity. The
// notification switches live in Profile Settings, so this page links there instead (B4).

// Not a transaction id (the mockup reused 24's digits).
const CUSTOMER_ID = "#WC-CLT-2025-0381";

export function SecurityProfile() {
  const u = CLIENT_USER;
  return (
    <Card icon={<PersonIcon size={26} />} title="Your Profile">
      <div className="flex flex-wrap items-center gap-5 px-5 pt-2 pb-5">
        <span className="relative shrink-0">
          <Avatar name={u.name} photo={u.photo} size={128} />
          <span aria-hidden className="absolute right-1 bottom-1 flex size-8 items-center justify-center rounded-full border-2 border-white bg-brand text-white">
            <EditIcon size={16} />
          </span>
        </span>
        <div className="min-w-[220px] flex-1">
          <p className="flex items-center gap-1.5 font-heading text-xl font-bold text-navy">
            {u.name} <VerifiedIcon size={22} className="text-[#14894a]" />
          </p>
          <p className="text-sm text-body">Customer ID: {CUSTOMER_ID}</p>
          <p className="mt-2"><Chip tone="green" icon={<VerifiedUserIcon size={16} />}>Verified Account</Chip></p>
          <ul className="mt-3 space-y-1.5 text-[15px] text-ink [&_svg]:shrink-0 [&_svg]:text-brand">
            <li className="flex items-center gap-2.5"><CallIcon size={20} />{u.phone}</li>
            <li className="flex items-center gap-2.5 break-all"><MailIcon size={20} />{u.email}</li>
            <li className="flex items-center gap-2.5"><LocationOnIcon size={20} />{u.city}, Pakistan</li>
          </ul>
        </div>
        <div className="flex w-full items-center gap-3 rounded-2xl bg-mint p-4 sm:w-auto sm:min-w-[240px]">
          <CheckCircleIcon size={40} className="shrink-0 text-[#14894a]" />
          <div>
            <p className="font-heading text-[15px] font-bold text-navy">Account Status</p>
            <p className="font-heading text-2xl font-extrabold text-brand">Active</p>
            <p className="text-[13px] text-body">Your account is in good standing.</p>
          </div>
        </div>
      </div>
    </Card>
  );
}

const SCORE = 95;
const SCORE_CHECKS = ["Strong Password", "2FA Enabled", "Verified Phone", "Verified Email"];

export function SecurityScore() {
  return (
    <Card icon={<VerifiedUserIcon size={26} />} title="Security Score">
      <div className="px-5 pt-1 pb-5">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
          <div className="relative w-[190px] shrink-0">
            {/* Semicircle gauge: pathLength 100 makes the dash length the score. */}
            <svg viewBox="0 0 200 110" role="img" aria-label={`Security score ${SCORE}%, excellent`} className="w-full">
              <path d="M16 100 A84 84 0 0 1 184 100" fill="none" stroke="#e3ebe6" strokeWidth="16" strokeLinecap="round" />
              <path d="M16 100 A84 84 0 0 1 184 100" fill="none" stroke="#036343" strokeWidth="16" strokeLinecap="round" pathLength={100} strokeDasharray={`${SCORE} 100`} />
            </svg>
            <div aria-hidden className="absolute inset-x-0 bottom-0 flex flex-col items-center">
              <span className="font-heading text-[34px] leading-none font-extrabold text-navy">{SCORE}%</span>
              <span className="mt-1.5"><Chip tone="green">Excellent</Chip></span>
            </div>
          </div>
          <ul className="space-y-2 text-[15px] text-ink">
            {SCORE_CHECKS.map((c) => (
              <li key={c} className="flex items-center gap-2.5"><CheckCircleIcon size={20} className="shrink-0 text-[#14894a]" />{c}</li>
            ))}
          </ul>
        </div>
        <p className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-mint px-4 py-2.5 text-sm font-medium text-navy">
          <LockIcon size={18} className="shrink-0 text-brand" /> Your account is well protected!
        </p>
      </div>
    </Card>
  );
}

function PasswordField({ id, label, autoComplete }: { id: string; label: string; autoComplete: string }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <label htmlFor={id} className="sr-only">{label}</label>
      <LockIcon size={20} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-brand" />
      <input id={id} type={shown ? "text" : "password"} autoComplete={autoComplete} placeholder={label} className={`${field} px-11`} />
      <button
        type="button"
        aria-label={shown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
        aria-pressed={shown}
        onClick={() => setShown(!shown)}
        className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-body hover:text-brand"
      >
        {shown ? <VisibilityIcon size={20} /> : <VisibilityOffIcon size={20} />}
      </button>
    </div>
  );
}

export function ChangePassword() {
  return (
    <Card icon={<LockIcon size={26} />} title="Change Password">
      <div className="flex flex-col gap-3 px-5 pb-5">
        <p className="-mt-1 text-sm text-body">Update your password regularly to keep your account secure.</p>
        <PasswordField id="current-password" label="Current Password" autoComplete="current-password" />
        <PasswordField id="new-password" label="New Password" autoComplete="new-password" />
        <PasswordField id="confirm-password" label="Confirm New Password" autoComplete="new-password" />
        {/* shortcut: no auth backend yet (data-pending); validate and submit the change once the auth API exists.
            Deliberately not a <form>, so a stray submit can't put passwords in the URL. */}
        <button type="button" data-pending="Updating your password" className="mt-1 inline-flex items-center justify-center gap-2 self-center rounded-full bg-brand px-6 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
          <RefreshIcon size={18} /> Update Password <ArrowForwardIcon size={18} />
        </button>
      </div>
    </Card>
  );
}

export function TwoFactor() {
  return (
    <Card
      icon={<ShieldIcon size={26} />}
      title="Two-Factor Authentication"
      action={
        <Toggle>
          <span className="sr-only">Two-factor authentication</span>
        </Toggle>
      }
    >
      <div className="px-5 pb-5">
        <p className="-mt-1 text-sm text-body">Add an extra layer of security to your account.</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <span aria-hidden className="relative flex shrink-0 items-center justify-center text-brand">
            <SmartphoneIcon size={96} />
            <span className="absolute -right-1 bottom-2 flex size-10 items-center justify-center rounded-full bg-white shadow-soft"><VerifiedUserIcon size={26} /></span>
          </span>
          <ul className="min-w-0 flex-1 basis-44 space-y-2 rounded-xl bg-mint p-4 text-[14px] text-ink">
            {["Use OTP via SMS", "Add authenticator app", "Keep your account safer"].map((t) => (
              <li key={t} className="flex items-center gap-2"><CheckCircleIcon size={18} className="shrink-0 text-[#14894a]" />{t}</li>
            ))}
          </ul>
        </div>
        {/* shortcut: the switch works in the page but is not saved, and Manage 2FA has no flow yet (data-pending); wire both
            to the auth API. */}
        <button type="button" data-pending="Managing 2FA" className="mt-4 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-5 py-2 font-heading text-sm font-bold text-brand hover:bg-mint">
          Manage 2FA <ArrowForwardIcon size={18} />
        </button>
      </div>
    </Card>
  );
}

// Activity built from the shared sample data: the Dec 20 consultation payment and the Dec 10 Case Details upload.
const ACTIVITY = [
  { at: "Dec 20, 2025 · 11:20 AM", text: "Consultation booked with Ali Raza Khan" },
  { at: "Dec 15, 2025 · 11:20 AM", text: "Login from Lahore, Pakistan" },
  { at: "Dec 10, 2025 · 11:45 AM", text: "Document uploaded: Case Details.pdf" },
];

export function AccountActivity() {
  return (
    <Card icon={<HistoryIcon size={26} />} title="Account Activity">
      <p className="-mt-1 px-5 text-sm text-body">Recent activities on your account.</p>
      <ul className="px-5 pt-1 pb-3">
        {ACTIVITY.map((a) => (
          <li key={a.at} className="flex flex-wrap items-center gap-x-6 gap-y-0.5 border-b border-line py-2.5 text-[14px] last:border-0">
            <span className="flex w-52 items-center gap-2.5 text-ink"><span aria-hidden className="size-2 rounded-full bg-[#14894a]" />{a.at}</span>
            <span className="text-navy">{a.text}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function NotificationsLink() {
  return (
    <Card icon={<NotificationsIcon size={26} />} title="Notification Preferences">
      <div className="px-5 pb-5">
        <p className="-mt-1 text-sm text-body">Email, SMS, in-app and appointment reminder settings are in Profile Settings.</p>
        <Link href="/client/settings" className="mt-3 inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline">
          Manage notification preferences <ArrowForwardIcon size={18} />
        </Link>
      </div>
    </Card>
  );
}
