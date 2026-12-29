import Image from "next/image";
import {
  ArrowForwardIcon,
  BalanceIcon,
  CalendarMonthIcon,
  CallIcon,
  CheckCircleIcon,
  DescriptionIcon,
  EditIcon,
  EditNoteIcon,
  HistoryIcon,
  HomeIcon,
  IdCardIcon,
  LocationOnIcon,
  MailIcon,
  PersonIcon,
  StarIcon,
  SyncIcon,
  VerifiedIcon,
  VerifiedUserIcon,
  WorkIcon,
} from "../icons";
import { Card, Chip } from "./ui";

// Account Verification & KYC (screen 60). Ayesha's contact details match My Profile and Settings (the mockup's phone number
// belonged to a client). Editing KYC details needs a form that is not in the design set yet.

export const VERIFIED_DOCUMENTS = [
  { label: "Bar Council Certificate", icon: <BalanceIcon size={30} /> },
  { label: "CNIC", icon: <IdCardIcon size={30} /> },
  { label: "Professional Photo", icon: <PersonIcon size={30} /> },
  { label: "Address Proof", icon: <HomeIcon size={30} /> },
];

const verified = <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Verified</Chip>;
const linkButton = "inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline";

export function VerificationStatus() {
  return (
    <section className="flex flex-wrap items-center gap-5 rounded-2xl border border-line bg-linear-to-br from-[#eef7f1] to-[#dcefe4] p-5 shadow-soft">
      <CheckCircleIcon size={88} className="shrink-0 text-brand" />
      <div className="min-w-0 flex-1 basis-48">
        <h2 className="font-heading text-lg font-bold text-navy">Verification Status</h2>
        <p className="font-heading text-[34px] leading-tight font-extrabold text-brand">Verified</p>
        <p className="text-[15px] text-ink">Your account is fully verified.</p>
      </div>
      <div className="flex flex-col items-start gap-2 sm:border-l sm:border-line sm:pl-6">
        <p className="flex items-start gap-2 text-[15px] text-ink">
          <CalendarMonthIcon size={22} className="text-brand" />
          <span>Verified On<br /><span className="font-semibold">Dec 16, 2025</span></span>
        </p>
        <Chip tone="green" icon={<CheckCircleIcon size={16} />}>All Features Unlocked</Chip>
      </div>
    </section>
  );
}

// shortcut: Edit Details, View All Documents and View History have no page or backend yet (data-pending shows a notice);
// wire them when KYC editing exists.
export function KycDetails() {
  return (
    <Card icon={<PersonIcon size={26} />} title="Your KYC Details" action={<button type="button" data-pending="Editing KYC details" className={linkButton}>Edit Details <ArrowForwardIcon size={18} /></button>}>
      <div className="grid grid-cols-1 gap-5 px-5 pt-2 pb-5 md:grid-cols-[1fr_auto]">
        <div className="flex flex-wrap items-center gap-5">
          <Image src="/images/people/ayesha-khan.webp" alt="" width={150} height={150} sizes="150px" className="size-[150px] shrink-0 rounded-2xl object-cover" />
          <div className="min-w-0 space-y-1.5 text-[15px] text-ink">
            <p className="flex items-center gap-1.5 font-heading text-2xl font-bold text-navy">
              Ayesha Khan <VerifiedIcon size={24} className="text-[#14894a]" />
            </p>
            <p className="text-body">Advocate</p>
            <p className="flex items-center gap-2"><CallIcon size={19} className="text-brand" /> +92 300 1234567</p>
            <p className="flex items-center gap-2 break-all"><MailIcon size={19} className="shrink-0 text-brand" /> ayesha.khan@wakeelconnect.pk</p>
            <p className="flex items-center gap-2"><LocationOnIcon size={19} className="text-brand" /> Lahore, Pakistan</p>
          </div>
        </div>
        <dl className="space-y-3 text-[15px] md:border-l md:border-line md:pl-6">
          <div className="flex items-start gap-3">
            <BalanceIcon size={26} className="text-brand" />
            <div><dt className="text-body">Bar Council No.</dt><dd className="font-semibold text-navy">BC-12345/2020</dd></div>
          </div>
          <div className="flex items-start gap-3">
            <VerifiedUserIcon size={26} className="text-brand" />
            <div><dt className="text-body">License Status</dt><dd className="mt-0.5"><Chip tone="green">Active</Chip></dd></div>
          </div>
          <div className="flex items-start gap-3">
            <WorkIcon size={26} className="text-brand" />
            <div><dt className="text-body">Experience</dt><dd className="font-semibold text-navy">5+ Years</dd></div>
          </div>
        </dl>
      </div>
    </Card>
  );
}

export function VerifiedDocuments() {
  return (
    <Card icon={<DescriptionIcon size={26} />} title="Verified Documents" action={<button type="button" data-pending="Verified documents" className={linkButton}>View All Documents <ArrowForwardIcon size={18} /></button>}>
      <ul className="grid grid-cols-2 gap-3 px-5 pt-2 pb-5 md:grid-cols-4">
        {VERIFIED_DOCUMENTS.map((d) => (
          <li key={d.label} className="flex flex-col items-center gap-2 rounded-xl border border-line p-4 text-center">
            <span className="text-brand">{d.icon}</span>
            <span className="font-heading text-[15px] leading-tight font-bold text-navy">{d.label}</span>
            {verified}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function VerificationHistory() {
  const th = "px-3 py-2.5 text-left font-semibold whitespace-nowrap text-ink";
  const td = "px-3 py-3";
  return (
    <Card icon={<HistoryIcon size={26} />} title="Verification History" action={<button type="button" data-pending="Verification history" className={linkButton}>View History <ArrowForwardIcon size={18} /></button>}>
      <div className="overflow-x-auto px-2 pb-2">
        <table className="w-full min-w-[560px] text-[14px]">
          <thead className="border-b border-line">
            <tr>{["Date", "Action", "Status", "Details"].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            <tr>
              <td className={`${td} whitespace-nowrap`}>Dec 16, 2025 – 10:45 AM</td>
              <td className={td}>Account Verification</td>
              <td className={td}><Chip tone="green" icon={<CheckCircleIcon size={16} />}>Completed</Chip></td>
              <td className={td}>All documents verified successfully.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function VerificationBenefits() {
  return (
    <Card icon={<StarIcon size={26} />} title="Verification Benefits" className="relative">
      <VerifiedUserIcon size={150} className="pointer-events-none absolute right-4 bottom-4 text-mint-strong" />
      <ul className="relative space-y-3 px-5 pt-1 pb-5 text-[15px] text-ink">
        {["Access to all platform features", "Build trust with clients", "Get more consultation requests", "Secure and professional profile"].map((b) => (
          <li key={b} className="flex items-center gap-2.5"><CheckCircleIcon size={24} className="shrink-0 text-brand" />{b}</li>
        ))}
      </ul>
    </Card>
  );
}

// shortcut: Update Information has no form or backend yet (data-pending shows a notice); link it to the KYC edit flow once it is designed.
export function UpdateInfo() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-line bg-linear-to-br from-[#f4faf6] to-[#dff0e6] p-5 shadow-soft">
      <EditNoteIcon size={96} className="pointer-events-none absolute right-4 bottom-4 hidden text-brand/25 sm:block" />
      <div className="relative sm:pr-24">
        <h2 className="flex items-center gap-2.5 font-heading text-lg font-bold text-navy">
          <SyncIcon size={26} className="text-brand" /> Need to Update Your Info?
        </h2>
        <p className="mt-1 text-[15px] text-ink">If your information has changed, please update your details.</p>
        <button type="button" data-pending="Updating KYC information" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
          <EditIcon size={18} /> Update Information <ArrowForwardIcon size={18} />
        </button>
      </div>
    </section>
  );
}
