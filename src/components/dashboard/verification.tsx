import Link from "next/link";
import {
  ArrowForwardIcon,
  CalendarMonthIcon,
  CallIcon,
  BalanceIcon,
  CheckCircleIcon,
  DescriptionIcon,
  EditIcon,
  EditNoteIcon,
  HistoryIcon,
  LocationOnIcon,
  MailIcon,
  PersonIcon,
  StarIcon,
  SyncIcon,
  VerifiedIcon,
  VerifiedUserIcon,
  WorkIcon,
} from "../icons";
import { PersonPhoto } from "../person-photo";
import { KYC_STATE, KycIcon, type KycState } from "./kyc-data";
import { Card, Chip } from "./ui";

// Account Verification & KYC (screen 60): the overall state (a live verified profile, else the application's status),
// the details on file and the uploaded documents, from GET /me, /lawyers/me and /applications/me. Contact details are
// edited on My Profile; the application's details and documents on KYC Submission (61).

const linkButton = "inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline";

export function VerificationStatus({ state, submittedAt }: { state: KycState; submittedAt?: string }) {
  const s = KYC_STATE[state];
  const good = s.tone === "green";
  return (
    <section className={`flex flex-wrap items-center gap-5 rounded-2xl border border-line p-5 shadow-soft ${good ? "bg-linear-to-br from-[#eef7f1] to-[#dcefe4]" : "bg-linear-to-br from-[#fffaf2] to-[#fdf0dc]"}`}>
      <CheckCircleIcon size={88} className={`shrink-0 ${good ? "text-brand" : "text-[#d9a441]"}`} />
      <div className="min-w-0 flex-1 basis-48">
        <h2 className="font-heading text-lg font-bold text-navy">Verification Status</h2>
        <p className={`font-heading text-[34px] leading-tight font-extrabold ${good ? "text-brand" : "text-navy"}`}>{s.label}</p>
        <p className="text-[15px] text-ink">{s.text}</p>
      </div>
      <div className="flex flex-col items-start gap-2 sm:border-l sm:border-line sm:pl-6">
        {submittedAt && (
          <p className="flex items-start gap-2 text-[15px] text-ink">
            <CalendarMonthIcon size={22} className="text-brand" />
            <span>Submitted On<br /><span className="font-semibold">{submittedAt}</span></span>
          </p>
        )}
        {good ? <Chip tone="green" icon={<CheckCircleIcon size={16} />}>All Features Unlocked</Chip> : <Chip tone={s.tone}>{s.label}</Chip>}
      </div>
    </section>
  );
}

export type KycPerson = { name: string; mobile?: string | null; email?: string | null; photoUrl?: string | null; city?: string | null; barCouncil?: string | null; years?: number | null };

export function KycDetails({ person, verified }: { person: KycPerson; verified: boolean }) {
  return (
    <Card icon={<PersonIcon size={26} />} title="Your KYC Details" action={<Link href="/advocate/profile" className={linkButton}>Edit Details <ArrowForwardIcon size={18} /></Link>}>
      <div className="grid grid-cols-1 gap-5 px-5 pt-2 pb-5 md:grid-cols-[1fr_auto]">
        <div className="flex flex-wrap items-center gap-5">
          <PersonPhoto name={person.name} photoUrl={person.photoUrl} px={150} className="size-[150px] rounded-2xl" />
          <div className="min-w-0 space-y-1.5 text-[15px] text-ink">
            <p className="flex items-center gap-1.5 font-heading text-2xl font-bold text-navy">
              {person.name} {verified && <VerifiedIcon size={24} className="text-[#14894a]" />}
            </p>
            <p className="text-body">Advocate</p>
            {person.mobile && <p className="flex items-center gap-2"><CallIcon size={19} className="text-brand" /> {person.mobile}</p>}
            {person.email && <p className="flex items-center gap-2 break-all"><MailIcon size={19} className="shrink-0 text-brand" /> {person.email}</p>}
            {person.city && <p className="flex items-center gap-2"><LocationOnIcon size={19} className="text-brand" /> {person.city}, Pakistan</p>}
          </div>
        </div>
        <dl className="space-y-3 text-[15px] md:border-l md:border-line md:pl-6">
          <div className="flex items-start gap-3">
            <BalanceIcon size={26} className="text-brand" />
            <div><dt className="text-body">Bar Council</dt><dd className="font-semibold text-navy">{person.barCouncil ?? "Not added yet"}</dd></div>
          </div>
          <div className="flex items-start gap-3">
            <VerifiedUserIcon size={26} className="text-brand" />
            <div><dt className="text-body">License Status</dt><dd className="mt-0.5">{verified ? <Chip tone="green">Verified</Chip> : <Chip tone="amber">Not verified</Chip>}</dd></div>
          </div>
          {person.years != null && (
            <div className="flex items-start gap-3">
              <WorkIcon size={26} className="text-brand" />
              <div><dt className="text-body">Experience</dt><dd className="font-semibold text-navy">{person.years} {person.years === 1 ? "Year" : "Years"}</dd></div>
            </div>
          )}
        </dl>
      </div>
    </Card>
  );
}

export function VerifiedDocuments({ documents, verified }: { documents: { key: string; label: string }[] | null; verified: boolean }) {
  return (
    <Card icon={<DescriptionIcon size={26} />} title={verified ? "Verified Documents" : "Uploaded Documents"} action={<Link href="/advocate/verification/status" className={linkButton}>View All Documents <ArrowForwardIcon size={18} /></Link>}>
      {documents && documents.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 px-5 pt-2 pb-5 md:grid-cols-4">
          {documents.map((d) => {
            return (
              <li key={d.key} className="flex flex-col items-center gap-2 rounded-xl border border-line p-4 text-center">
                <KycIcon docKey={d.key} size={30} className="text-brand" />
                <span className="font-heading text-[15px] leading-tight font-bold text-navy">{d.label}</span>
                {verified ? <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Verified</Chip> : <Chip tone="blue">Uploaded</Chip>}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-5 pt-1 pb-5 text-[15px] text-ink">{verified ? "Your credentials were verified by the WakeelConnect team." : "No documents uploaded yet."}</p>
      )}
    </Card>
  );
}

// The API keeps the submission time and the latest decision (without its own date), not a full event log.
export function VerificationHistory({ submittedAt, state, reason }: { submittedAt?: string; state: KycState; reason?: string | null }) {
  const th = "px-3 py-2.5 text-left font-semibold whitespace-nowrap text-ink";
  const td = "px-3 py-3";
  const decided = state === "approved" || state === "returned" || state === "rejected";
  const s = KYC_STATE[state];
  return (
    <Card icon={<HistoryIcon size={26} />} title="Verification History">
      {!submittedAt ? (
        <p className="px-5 pt-1 pb-5 text-[15px] text-ink">No verification activity yet.</p>
      ) : (
        <div className="overflow-x-auto px-2 pb-2">
          <table className="w-full min-w-[560px] text-[14px]">
            <thead className="border-b border-line">
              <tr>{["Date", "Action", "Status", "Details"].map((h) => <th key={h} className={th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {decided && (
                <tr className="border-b border-line">
                  <td className={`${td} whitespace-nowrap text-body`}>After review</td>
                  <td className={td}>Verification Decision</td>
                  <td className={td}><Chip tone={s.tone}>{s.label}</Chip></td>
                  <td className={td}>{reason ?? s.text}</td>
                </tr>
              )}
              <tr>
                <td className={`${td} whitespace-nowrap`}>{submittedAt}</td>
                <td className={td}>Application Submitted</td>
                <td className={td}><Chip tone="green" icon={<CheckCircleIcon size={16} />}>Completed</Chip></td>
                <td className={td}>Details and documents sent for review.</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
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

// Update Information opens KYC Document Submission (61) to upload a fresh set of documents.
export function UpdateInfo() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-line bg-linear-to-br from-[#f4faf6] to-[#dff0e6] p-5 shadow-soft">
      <EditNoteIcon size={96} className="pointer-events-none absolute right-4 bottom-4 hidden text-brand/25 sm:block" />
      <div className="relative sm:pr-24">
        <h2 className="flex items-center gap-2.5 font-heading text-lg font-bold text-navy">
          <SyncIcon size={26} className="text-brand" /> Need to Update Your Info?
        </h2>
        <p className="mt-1 text-[15px] text-ink">If your information has changed, please update your details.</p>
        <Link href="/advocate/verification/submit" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
          <EditIcon size={18} /> Update Information <ArrowForwardIcon size={18} />
        </Link>
      </div>
    </section>
  );
}
