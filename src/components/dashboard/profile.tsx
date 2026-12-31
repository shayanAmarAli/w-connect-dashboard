"use client";

import Link from "next/link";
import { useActionState, useRef, useState, useTransition } from "react";
import {
  ArrowForwardIcon,
  BalanceIcon,
  BarChartIcon,
  CallIcon,
  ChatIcon,
  ImageIcon,
  MailIcon,
  PersonIcon,
  RefreshIcon,
  SaveIcon,
  ScheduleIcon,
  StarIcon,
  VerifiedUserIcon,
  WorkIcon,
} from "../icons";
import { PersonPhoto } from "../person-photo";
import { reach } from "../reach";
import { keepValues } from "./keep-values";
import { type ProfileResult, saveProfile, uploadProfilePhoto } from "./profile-actions";
import { Card, Chip } from "./ui";

// My Profile (screen 32): the account (GET /me) and, once verification is approved, the public profile (GET /lawyers/me).
// One Save Changes covers both cards: the Professional Details fields join the Personal Information form by its id.
// Verified credentials (bar council, years of practice) are read-only; the desk verifies them.

export type ProfileAccount = { name: string; email: string; mobile: string; photoUrl?: string | null };
export type ProfileLawyer = { bio: string; primary: string; specializations: string[]; languages: string[]; years: number; barCouncil: string; verified: boolean; rating: number; reviews: number };
export type ProfileDocument = { label: string; provided: boolean };

type ProfileProps = { account: ProfileAccount; lawyer: ProfileLawyer | null; specializationOptions: string[]; documents: ProfileDocument[] | null };

const TABS = [
  { key: "personal", label: "Personal Info", icon: <PersonIcon size={22} /> },
  { key: "professional", label: "Professional Details", icon: <WorkIcon size={22} /> },
  { key: "documents", label: "Verification Documents", icon: <VerifiedUserIcon size={22} /> },
  { key: "availability", label: "Availability", icon: <ScheduleIcon size={22} /> },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function ProfileTabs({ account, lawyer, specializationOptions, documents }: ProfileProps) {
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
      {/* Kept mounted (hidden) so unsaved edits survive switching tabs, and the Professional fields stay in the form. */}
      <div hidden={tab !== "personal"}>
        <PersonalInformation account={account} lawyer={lawyer} />
      </div>
      <div hidden={tab !== "personal" && tab !== "professional"}>
        <ProfessionalDetails lawyer={lawyer} specializationOptions={specializationOptions} />
      </div>
      {tab === "documents" && <DocumentsPanel documents={documents} verified={!!lawyer?.verified} />}
      {tab === "availability" && <AvailabilityPanel />}
    </div>
  );
}

const input = "w-full rounded-xl border border-line bg-white px-4 py-2.5 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";
const fieldLabel = "mb-1 block font-heading text-[15px] font-bold text-navy";
const FORM_ID = "profile-form";

// Reset restores the form natively (onReset puts back the controlled bio). The bio belongs to the public profile, so it
// shows once that exists.
// Layout by screen size, with the card's width as a guard (it is about as wide at md as at lg, and narrower on xl where
// it shares the row):
// - small: a large centred photo with Change Photo, then the fields stacked, then Reset / Save;
// - md: a photo row (88px photo, name, Change Photo on the right), Full Name | Phone, Email, Bio with its counter beside
//   the label, and Reset / Save in a footer;
// - lg with a card of 640px or more: a left column with the photo, name and Change Photo beside the same fields.
function PersonalInformation({ account, lawyer }: { account: ProfileAccount; lawyer: ProfileLawyer | null }) {
  const [bio, setBio] = useState(lawyer?.bio ?? "");
  const [state, action, saving] = useActionState<ProfileResult, FormData>((prev, form) => reach(saveProfile(prev, form)), null);
  const [, startTransition] = useTransition();
  const required = <span aria-hidden className="text-[#d93636]"> *</span>;
  return (
    <Card icon={<PersonIcon size={26} />} title="Personal Information" subtitle={<span className="hidden md:block">Keep your basic information up to date.</span>}>
      <form id={FORM_ID} onSubmit={(e) => keepValues(e, action, startTransition)} onReset={() => setBio(lawyer?.bio ?? "")} className="@container">
        <div className="grid gap-6 px-5 pt-1 pb-3.5 md:gap-5 md:pt-5 md:pb-5 lg:@min-[640px]:grid-cols-[220px_1fr] lg:@min-[640px]:gap-0 lg:@min-[640px]:p-0">
          <p className="-mt-2 text-sm text-body md:hidden">Keep your basic information up to date.</p>
          <div className="flex flex-col items-center gap-3 md:flex-row md:gap-4 lg:@min-[640px]:flex-col lg:@min-[640px]:justify-center lg:@min-[640px]:border-r lg:@min-[640px]:border-line lg:@min-[640px]:p-6">
            <PersonPhoto name={account.name} photoUrl={account.photoUrl} px={180} className="size-[180px] rounded-full md:size-[88px] lg:@min-[640px]:size-[150px]" />
            <div className="hidden min-w-0 md:block md:flex-1 lg:@min-[640px]:flex-none lg:@min-[640px]:text-center">
              <p className="font-heading text-lg font-bold text-navy">{account.name}</p>
              <p className="text-sm text-body lg:@min-[640px]:hidden">Profile photo</p>
            </div>
            <PhotoButton />
          </div>
          <div className="grid min-w-0 gap-3.5 md:grid-cols-2 md:gap-x-5 lg:@min-[640px]:p-6">
            <div>
              <label htmlFor="full-name" className={fieldLabel}>Full Name{required}</label>
              <div className="relative">
                <PersonIcon size={20} className="pointer-events-none absolute top-1/2 left-3.5 hidden -translate-y-1/2 text-brand md:block" />
                <input id="full-name" name="name" required defaultValue={account.name} autoComplete="name" className={`${input} md:pl-11`} />
              </div>
            </div>
            <div className="md:col-span-2">
              <label htmlFor="email" className={fieldLabel}>Email Address{required}</label>
              <div className="relative">
                <MailIcon size={20} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-brand" />
                <input id="email" name="email" type="email" required defaultValue={account.email} autoComplete="email" className={`${input} pl-11`} />
              </div>
            </div>
            {/* Phone follows Email in the DOM (the small order) but sits beside Full Name from medium. */}
            <div className="md:col-start-2 md:row-start-1">
              <label htmlFor="phone" className={fieldLabel}>Phone Number{required}</label>
              <div className="relative">
                <CallIcon size={20} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-brand" />
                <input id="phone" name="phone" type="tel" required defaultValue={account.mobile} autoComplete="tel" className={`${input} pl-11`} />
              </div>
            </div>
            {lawyer && (
              <div className="md:col-span-2">
                <label htmlFor="bio" className={fieldLabel}>Bio / About Me</label>
                <textarea id="bio" name="bio" rows={4} value={bio} onChange={(e) => setBio(e.target.value)} className={`${input} resize-y`} />
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 px-5 pb-5 md:border-t md:border-line md:py-4">
          {state && (
            <p role={"error" in state ? "alert" : "status"} className={`mr-auto text-sm font-medium ${"error" in state ? "text-[#c62828]" : "text-[#137a46]"}`}>
              {"error" in state ? state.error : "Changes saved."}
            </p>
          )}
          <button type="reset" className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-brand px-5 py-2.5 font-heading text-sm font-bold text-brand hover:bg-mint">
            <RefreshIcon size={18} /> Reset
          </button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
            <SaveIcon size={18} /> {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </form>
    </Card>
  );
}

// Change Photo: picking a file uploads it straight away (no separate save), outside the profile form.
function PhotoButton() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, startTransition] = useTransition();
  return (
    <div className="flex flex-col items-center gap-1">
      <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-mint disabled:opacity-60 md:rounded-xl md:px-5 md:py-2.5">
        <ImageIcon size={18} /> {uploading ? "Uploading…" : "Change Photo"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
        aria-label="Choose a new profile photo"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          const data = new FormData();
          data.append("file", file);
          startTransition(async () => setError((await reach(uploadProfilePhoto(data)))?.error ?? null));
        }}
      />
      {error && <p role="alert" className="max-w-56 text-center text-[13px] font-medium text-[#c62828]">{error}</p>}
    </div>
  );
}

function ProfessionalDetails({ lawyer, specializationOptions }: { lawyer: ProfileLawyer | null; specializationOptions: string[] }) {
  return (
    <Card icon={<WorkIcon size={26} />} title="Professional Details">
      {!lawyer ? (
        <div className="px-5 pt-1 pb-5 text-[15px] text-ink">
          Your professional details appear here once your verification is approved.
          <Link href="/advocate/verification" className={`${panelLink} mt-3 flex w-fit`}>View Verification <ArrowForwardIcon size={18} /></Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 px-5 pt-1 pb-5 lg:grid-cols-[1fr_220px]">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="experience" className={fieldLabel}>Experience</label>
              <input id="experience" readOnly value={`${lawyer.years} ${lawyer.years === 1 ? "Year" : "Years"}`} className={`${input} bg-[#f7faf8]`} />
            </div>
            <div>
              <label htmlFor="specialization" className={fieldLabel}>Specialization</label>
              <select id="specialization" name="primary" form={FORM_ID} defaultValue={lawyer.primary} className={input}>
                {[...new Set([lawyer.primary, ...specializationOptions])].map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="bar-council" className={fieldLabel}>Bar Council</label>
              <input id="bar-council" readOnly value={lawyer.barCouncil} className={`${input} bg-[#f7faf8]`} />
            </div>
            <div>
              <label htmlFor="languages" className={fieldLabel}>Languages</label>
              <input id="languages" name="languages" form={FORM_ID} defaultValue={lawyer.languages.join(", ")} placeholder="English, Urdu" aria-describedby="languages-hint" className={input} />
              <p id="languages-hint" className="mt-1 text-[13px] text-body">Separate languages with commas.</p>
            </div>
          </div>
          <p className="flex flex-col items-center justify-center gap-2 rounded-xl bg-mint p-4 text-center text-sm text-ink">
            <BalanceIcon size={34} className="text-brand" />
            Keep your profile updated to build trust and get more clients on WakeelConnect.
          </p>
        </div>
      )}
    </Card>
  );
}

const panelLink = "inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-2 font-heading text-sm font-bold text-brand hover:bg-mint";

// The application's checklist when there is one; an advocate approved without an application on file (onboarded by the
// desk) sees a plain line instead.
function DocumentsPanel({ documents, verified }: { documents: ProfileDocument[] | null; verified: boolean }) {
  return (
    <Card icon={<VerifiedUserIcon size={26} />} title="Verification Documents">
      {documents ? (
        <ul className="px-5">
          {documents.map((d) => (
            <li key={d.label} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
              <VerifiedUserIcon size={22} className="text-brand" />
              <span className="flex-1 font-heading text-[15px] font-bold text-navy">{d.label}</span>
              {d.provided ? <Chip tone={verified ? "green" : "blue"}>{verified ? "Verified" : "Uploaded"}</Chip> : <Chip tone="amber">Not uploaded</Chip>}
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 pt-1 text-[15px] text-ink">{verified ? "Your credentials were verified by the WakeelConnect team." : "You haven't uploaded verification documents yet."}</p>
      )}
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

export function ProfileStatus({ verified }: { verified: boolean }) {
  return (
    <Card icon={<VerifiedUserIcon size={26} />} title="Profile Status">
      <div className="flex flex-wrap items-center gap-4 px-5 pt-2 pb-5">
        <VerifiedUserIcon size={88} className={`shrink-0 ${verified ? "text-brand" : "text-[#c6d6cd]"}`} />
        <div className="min-w-0 flex-1 basis-48">
          <p className="font-heading text-2xl font-extrabold text-navy">{verified ? "Verified Advocate" : "Not Verified Yet"}</p>
          <p className="text-sm text-ink">{verified ? "Your profile is verified and visible to clients." : "Complete your verification so clients can find and book you."}</p>
          <Link href="/advocate/verification" className={`${panelLink} mt-3 py-1.5`}>View Verification Details <ArrowForwardIcon size={18} /></Link>
        </div>
      </div>
    </Card>
  );
}

export function PracticeAreas({ areas }: { areas: string[] }) {
  return (
    <Card icon={<BalanceIcon size={26} />} title="Practice Areas">
      {areas.length === 0 && <p className="px-5 pt-1 pb-5 text-sm text-muted">Your practice areas appear once your profile is live.</p>}
      <ul className="flex flex-wrap gap-2.5 px-5 pt-1 pb-5 empty:hidden">
        {areas.map((a) => <li key={a} className="rounded-full border border-line bg-[#f7faf8] px-4 py-1.5 text-sm text-ink">{a}</li>)}
      </ul>
    </Card>
  );
}

// The public profile's own figures (GET /lawyers/me). Client and earnings totals have no source on this endpoint.
export function YourStatistics({ lawyer }: { lawyer: Pick<ProfileLawyer, "rating" | "reviews" | "years"> | null }) {
  if (!lawyer) return null;
  const stats = [
    { value: lawyer.reviews ? lawyer.rating.toFixed(1) : "–", label: "Client Rating", icon: <StarIcon size={24} className="text-gold" /> },
    { value: String(lawyer.reviews), label: "Reviews", icon: <ChatIcon size={24} className="text-brand" /> },
    { value: `${lawyer.years}`, label: "Years of Practice", icon: <ScheduleIcon size={24} className="text-brand" /> },
  ];
  return (
    <Card icon={<BarChartIcon size={26} />} title="Your Statistics">
      <dl className="grid grid-cols-3 divide-x divide-line px-2 pt-1 pb-5 text-center">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse items-center gap-0.5 px-1">
            <dt className="text-[13px] text-body">{s.label}</dt>
            <dd className="flex flex-col items-center font-heading text-lg font-extrabold text-navy sm:text-xl">{s.icon}{s.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
