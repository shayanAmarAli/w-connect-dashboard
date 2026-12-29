"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowForwardIcon,
  BalanceIcon,
  BarChartIcon,
  CallIcon,
  GroupsIcon,
  ImageIcon,
  MailIcon,
  PaymentsIcon,
  PersonIcon,
  RefreshIcon,
  SaveIcon,
  ScheduleIcon,
  StarIcon,
  VerifiedUserIcon,
  WorkIcon,
} from "../icons";
import { Avatar, Card, Chip } from "./ui";
import { VERIFIED_DOCUMENTS } from "./verification";

// My Profile (screen 32). Tabs and the bio counter run in the browser; nothing is saved yet. Bar Council number and stats
// match Verification (60) and the dashboard home (31) rather than this mockup's own values.

const TABS = [
  { key: "personal", label: "Personal Info", icon: <PersonIcon size={22} /> },
  { key: "professional", label: "Professional Details", icon: <WorkIcon size={22} /> },
  { key: "documents", label: "Verification Documents", icon: <VerifiedUserIcon size={22} /> },
  { key: "availability", label: "Availability", icon: <ScheduleIcon size={22} /> },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function ProfileTabs() {
  const [tab, setTab] = useState<TabKey>("personal");
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div role="group" aria-label="Profile sections" className="flex flex-wrap gap-2.5">
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 font-heading text-[15px] font-bold shadow-soft ${active ? "border-brand bg-brand text-white" : "border-line bg-white text-navy hover:border-brand [&_svg]:text-brand"}`}
            >
              {t.icon}
              {t.label}
            </button>
          );
        })}
      </div>
      {tab === "personal" && <PersonalInformation />}
      {(tab === "personal" || tab === "professional") && <ProfessionalDetails />}
      {tab === "documents" && <DocumentsPanel />}
      {tab === "availability" && <AvailabilityPanel />}
    </div>
  );
}

const input = "w-full rounded-xl border border-line bg-white px-4 py-2.5 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
const fieldLabel = "mb-1 block font-heading text-[15px] font-bold text-navy";
const BIO = "Experienced family lawyer with a passion for justice and client care.";
const BIO_MAX = 200;
const PRACTICE_AREAS = ["Family Law", "Property Law", "Civil Law", "Consumer Rights", "Legal Consultation"];

// shortcut: Change Photo and Save Changes have no backend (data-pending shows a notice); wire them to the profile API.
// Reset restores the form natively (onReset puts back the controlled bio); the form never submits.
function PersonalInformation() {
  const [bio, setBio] = useState(BIO);
  const required = <span aria-hidden className="text-[#d93636]"> *</span>;
  return (
    <Card icon={<PersonIcon size={26} />} title="Personal Information">
      <form onSubmit={(e) => e.preventDefault()} onReset={() => setBio(BIO)} className="grid gap-6 px-5 pt-1 pb-5 md:grid-cols-[190px_1fr]">
        <p className="-mt-2 text-sm text-body md:col-span-2">Keep your basic information up to date.</p>
        <div className="flex flex-col items-center gap-3">
          <Avatar name="Ayesha Khan" photo="/images/people/ayesha-khan.webp" size={180} />
          <button type="button" data-pending="Photo uploads" className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold text-brand hover:bg-mint">
            <ImageIcon size={18} /> Change Photo
          </button>
        </div>
        <div className="flex min-w-0 flex-col gap-3.5">
          <div>
            <label htmlFor="full-name" className={fieldLabel}>Full Name{required}</label>
            <input id="full-name" name="name" required defaultValue="Ayesha Khan" autoComplete="name" className={input} />
          </div>
          <div>
            <label htmlFor="email" className={fieldLabel}>Email Address{required}</label>
            <div className="relative">
              <MailIcon size={20} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-brand" />
              <input id="email" name="email" type="email" required defaultValue="ayesha.khan@wakeelconnect.pk" autoComplete="email" className={`${input} pl-11`} />
            </div>
          </div>
          <div>
            <label htmlFor="phone" className={fieldLabel}>Phone Number{required}</label>
            <div className="relative">
              <CallIcon size={20} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-brand" />
              <input id="phone" name="phone" type="tel" required defaultValue="+92 300 1234567" autoComplete="tel" className={`${input} pl-11`} />
            </div>
          </div>
          <div>
            <label htmlFor="bio" className={fieldLabel}>Bio / About Me</label>
            <div className="relative">
              <textarea id="bio" name="bio" rows={3} maxLength={BIO_MAX} value={bio} onChange={(e) => setBio(e.target.value)} aria-describedby="bio-count" className={`${input} resize-y pb-6`} />
              <span id="bio-count" className="absolute right-3 bottom-2.5 text-[13px] text-body">{bio.length} / {BIO_MAX}</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            <button type="reset" className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-brand px-5 py-2.5 font-heading text-sm font-bold text-brand hover:bg-mint">
              <RefreshIcon size={18} /> Reset
            </button>
            <button type="button" data-pending="Saving changes" className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
              <SaveIcon size={18} /> Save Changes
            </button>
          </div>
        </div>
      </form>
    </Card>
  );
}

// shortcut: professional details are not saved (no backend); they share Save Changes when the profile API exists.
function ProfessionalDetails() {
  return (
    <Card icon={<WorkIcon size={26} />} title="Professional Details">
      <div className="grid grid-cols-1 gap-5 px-5 pt-1 pb-5 lg:grid-cols-[1fr_220px]">
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="experience" className={fieldLabel}>Experience</label>
            <select id="experience" defaultValue="5+" className={input}>
              <option value="1-2">1–2 Years</option>
              <option value="3-5">3–5 Years</option>
              <option value="5+">5+ Years</option>
            </select>
          </div>
          <div>
            <label htmlFor="specialization" className={fieldLabel}>Specialization</label>
            <select id="specialization" defaultValue="Family Law" className={input}>
              {PRACTICE_AREAS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="bar-council" className={fieldLabel}>Bar Council No.</label>
            <input id="bar-council" defaultValue="BC-12345/2020" className={input} />
          </div>
          <div>
            <label htmlFor="languages" className={fieldLabel}>Languages</label>
            <select id="languages" defaultValue="en-ur" className={input}>
              <option value="en-ur">English, Urdu</option>
              <option value="en">English</option>
              <option value="ur">Urdu</option>
            </select>
          </div>
        </div>
        <p className="flex flex-col items-center justify-center gap-2 rounded-xl bg-mint p-4 text-center text-sm text-ink">
          <BalanceIcon size={34} className="text-brand" />
          Keep your profile updated to build trust and get more clients on WakeelConnect.
        </p>
      </div>
    </Card>
  );
}

const panelLink = "inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-2 font-heading text-sm font-bold text-brand hover:bg-mint";

function DocumentsPanel() {
  return (
    <Card icon={<VerifiedUserIcon size={26} />} title="Verification Documents">
      <ul className="px-5">
        {VERIFIED_DOCUMENTS.map((d) => (
          <li key={d.label} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
            <span className="text-brand">{d.icon}</span>
            <span className="flex-1 font-heading text-[15px] font-bold text-navy">{d.label}</span>
            <Chip tone="green">Verified</Chip>
          </li>
        ))}
      </ul>
      <div className="px-5 pt-2 pb-5">
        <Link href="/advocate/verification" className={panelLink}>View Verification Details <ArrowForwardIcon size={18} /></Link>
      </div>
    </Card>
  );
}

function AvailabilityPanel() {
  return (
    <Card icon={<ScheduleIcon size={26} />} title="Availability">
      <div className="px-5 pt-1 pb-5">
        <p className="text-[15px] text-ink">Set your weekly working hours, consultation slots and unavailable dates so clients can book you.</p>
        <Link href="/advocate/availability" className={`${panelLink} mt-4`}>Manage Availability <ArrowForwardIcon size={18} /></Link>
      </div>
    </Card>
  );
}

export function ProfileStatus() {
  return (
    <Card icon={<VerifiedUserIcon size={26} />} title="Profile Status">
      <div className="flex flex-wrap items-center gap-4 px-5 pt-2 pb-5">
        <VerifiedUserIcon size={88} className="shrink-0 text-brand" />
        <div className="min-w-0 flex-1 basis-48">
          <p className="font-heading text-2xl font-extrabold text-navy">Verified Advocate</p>
          <p className="text-sm text-ink">Your profile is verified and visible to clients.</p>
          <Link href="/advocate/verification" className={`${panelLink} mt-3 py-1.5`}>View Verification Details <ArrowForwardIcon size={18} /></Link>
        </div>
      </div>
    </Card>
  );
}

export function PracticeAreas() {
  return (
    <Card icon={<BalanceIcon size={26} />} title="Practice Areas">
      <ul className="flex flex-wrap gap-2.5 px-5 pt-1 pb-5">
        {PRACTICE_AREAS.map((a) => <li key={a} className="rounded-full border border-line bg-[#f7faf8] px-4 py-1.5 text-sm text-ink">{a}</li>)}
      </ul>
    </Card>
  );
}

// Same figures as the dashboard home's profile card and earnings.
const STATS = [
  { value: "248+", label: "Clients", icon: <GroupsIcon size={24} className="text-brand" /> },
  { value: "4.8", label: "Client Rating", icon: <StarIcon size={24} className="text-gold" /> },
  { value: "PKR 125,000", label: "Total Earnings", icon: <PaymentsIcon size={24} className="text-brand" /> },
];

export function YourStatistics() {
  return (
    <Card icon={<BarChartIcon size={26} />} title="Your Statistics">
      <dl className="grid grid-cols-3 divide-x divide-line px-2 pt-1 pb-5 text-center">
        {STATS.map((s) => (
          <div key={s.label} className="flex flex-col-reverse items-center gap-0.5 px-1">
            <dt className="text-[13px] text-body">{s.label}</dt>
            <dd className="flex flex-col items-center font-heading text-lg font-extrabold text-navy sm:text-xl">{s.icon}{s.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
