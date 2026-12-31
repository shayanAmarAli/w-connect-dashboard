import Link from "next/link";
import type { AssignedMatter } from "@/lib/api/practice";
import { formatDate, formatPkr, formatTime } from "@/lib/format";
import {
  AccountBalanceWalletIcon,
  BalanceIcon,
  CalendarMonthIcon,
  CheckCircleIcon,
  EditIcon,
  FolderIcon,
  ScheduleIcon,
  StarIcon,
} from "../icons";
import { PersonPhoto } from "../person-photo";
import { type Appointment, ConsultationChip, MODE_LABEL, instantParts } from "./consultation-status";
import { Card, Chip, StatCard, ViewAll } from "./ui";

// Advocate dashboard home (screen 31), from the API: consultations, matters, the wallet and the public listing. The
// mockup's month-on-month trends have no API behind them and are left out. Each section loads on its own: null means it
// couldn't load, shown as "—" or a note instead of failing the whole page.

export type HomeStats = { appointments: number | null; activeCases: number | null; balancePkr: number | null; rating: number | null };

export function StatRow({ stats }: { stats: HomeStats }) {
  const cards = [
    { label: "Total Appointments", value: stats.appointments === null ? "—" : String(stats.appointments), icon: <CalendarMonthIcon size={30} />, tile: "bg-[#e2f3e9] text-brand" },
    { label: "Active Cases", value: stats.activeCases === null ? "—" : String(stats.activeCases), icon: <FolderIcon size={30} />, tile: "bg-[#e1edff] text-[#2563c9]" },
    { label: "Available Balance", value: stats.balancePkr === null ? "—" : formatPkr(stats.balancePkr), icon: <AccountBalanceWalletIcon size={30} />, tile: "bg-[#efe8ff] text-[#6d3fd1]" },
    { label: "Average Rating", value: stats.rating === null ? "—" : stats.rating.toFixed(1), icon: <StarIcon size={30} />, tile: "bg-[#fff4d9] text-[#e0a100]" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {cards.map((s) => (
        <StatCard key={s.label} icon={s.icon} tile={s.tile} label={s.label} value={s.value} />
      ))}
    </div>
  );
}

// The next three upcoming consultations (soonest first).
// shortcut: no Join button; video meetings aren't built yet, so rows open the details page.
export function UpcomingAppointments({ appointments }: { appointments: Appointment[] | null }) {
  return (
    <Card icon={<CalendarMonthIcon size={26} />} title="Upcoming Appointments" action={<ViewAll href="/advocate/appointments" />}>
      {appointments === null ? (
        <p className="px-5 py-8 text-center text-sm text-muted">Your appointments couldn&apos;t be loaded. Refresh the page to try again.</p>
      ) : appointments.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted">No upcoming appointments.</p>
      ) : (
        <ul className="px-4 pb-2">
          {appointments.map((a) => {
            const d = instantParts(a.scheduledAt);
            return (
              <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line py-3 last:border-0">
                <span className="flex w-[124px] shrink-0 items-center gap-2.5 rounded-xl bg-[#eef7f1] px-3 py-2 text-[13px] leading-tight text-ink">
                  <ScheduleIcon size={20} className="text-brand" />
                  <span>{d.weekday}, {d.month} {d.day}<br />{formatTime(a.scheduledAt)}</span>
                </span>
                <span className="flex min-w-[180px] flex-1 items-center gap-3">
                  <PersonPhoto name={a.clientName} photoUrl={a.clientPhotoUrl} px={48} className="size-12 rounded-full" />
                  <span className="min-w-0">
                    <span className="block font-heading text-[15px] font-bold text-navy">{a.clientName}</span>
                    <span className="block text-[13px] text-body">{MODE_LABEL[a.mode]} • Consultation</span>
                  </span>
                </span>
                <ConsultationChip status={a.status} />
                <Link href={`/advocate/appointments/${a.id}`} className="rounded-lg border-[1.5px] border-brand px-3.5 py-1.5 font-heading text-sm font-bold text-brand hover:bg-mint">
                  View
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

const MATTER_CHIP: Record<AssignedMatter["status"], { tone: "blue" | "amber" | "green" | "orange"; label: string }> = {
  active: { tone: "blue", label: "Active" },
  closure_requested: { tone: "amber", label: "Closure Requested" },
  completed: { tone: "green", label: "Completed" },
  closed: { tone: "orange", label: "Closed" },
};

// The three most recently opened matters.
export function RecentCases({ matters }: { matters: AssignedMatter[] | null }) {
  const th = "px-3 py-2.5 text-left font-semibold whitespace-nowrap text-ink";
  const td = "px-3 py-3";
  return (
    <Card icon={<BalanceIcon size={26} />} title="Recent Cases" action={<ViewAll href="/advocate/cases" />}>
      {matters === null ? (
        <p className="px-5 py-8 text-center text-sm text-muted">Your cases couldn&apos;t be loaded. Refresh the page to try again.</p>
      ) : matters.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted">No cases yet. A case opens when a client accepts your proposal.</p>
      ) : (
        <div className="overflow-x-auto px-2 pb-2">
          <table className="w-full min-w-[540px] text-[14px]">
            <thead className="border-b border-line bg-[#f7faf8]">
              <tr>
                {["Case Title", "Client", "Status", "Opened", "Action"].map((h) => <th key={h} className={th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {matters.map((m) => {
                const chip = MATTER_CHIP[m.status] ?? { tone: "blue", label: m.status };
                return (
                  <tr key={m.id} className="border-b border-line/70 last:border-0">
                    <td className={td}>{m.title}</td>
                    <td className={td}>{m.clientName}</td>
                    <td className={td}><Chip tone={chip.tone}>{chip.label}</Chip></td>
                    <td className={`${td} whitespace-nowrap`}>{formatDate(m.openedAt)}</td>
                    <td className={td}>
                      <Link href={`/advocate/cases/${m.id}`} className="rounded-lg border-[1.5px] border-brand px-3 py-1 font-heading text-sm font-bold text-brand hover:bg-mint">View</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

// `listing` is the advocate's public profile: null until the application is approved, undefined when it couldn't load
// (then the verification badge is left out rather than guessed). `clients` is null when the lists behind it didn't load.
export function ProfileCard({ name, photoUrl, clients, listing }: { name: string; photoUrl?: string | null; clients: number | null; listing: { rating: number; years: number; verified: boolean } | null | undefined }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-line bg-linear-to-br from-[#f2f9f5] to-[#ddf0e5] p-5 shadow-soft">
      <svg aria-hidden viewBox="0 0 200 200" className="pointer-events-none absolute -top-10 -right-10 size-48 text-white/50"><circle cx="100" cy="100" r="100" fill="currentColor" /></svg>
      <div className="relative flex items-center gap-4">
        <span className="relative shrink-0">
          <PersonPhoto name={name} photoUrl={photoUrl} px={104} className="size-[104px] rounded-full" />
          {listing?.verified && <CheckCircleIcon size={26} className="absolute right-0 bottom-1 rounded-full bg-white text-[#14894a]" />}
        </span>
        <div>
          <h2 className="font-heading text-2xl font-bold text-navy">{name}</h2>
          <p className="text-[15px] text-ink">Advocate</p>
          {listing?.verified ? (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#d4eedd] px-3 py-1 text-sm font-semibold text-[#137a46]">
              <CheckCircleIcon size={16} /> Verified
            </span>
          ) : listing === null && (
            <Link href="/advocate/verification" className="mt-2 inline-flex rounded-full bg-[#fff1df] px-3 py-1 text-sm font-semibold text-[#c25e00] hover:underline">Verification pending</Link>
          )}
        </div>
      </div>
      <dl className="relative mt-5 grid grid-cols-3 divide-x divide-line text-center">
        {[[clients === null ? "—" : String(clients), "Clients"], [listing ? listing.rating.toFixed(1) : "—", "Rating"], [listing ? `${listing.years} Years` : "—", "Experience"]].map(([v, l]) => (
          <div key={l}>
            <dt className="sr-only">{l}</dt>
            <dd className="flex items-center justify-center gap-1 font-heading text-xl font-extrabold text-navy">
              {v}
              {l === "Rating" && <StarIcon size={18} className="text-gold" />}
            </dd>
            <dd className="text-sm text-body">{l}</dd>
          </div>
        ))}
      </dl>
      <Link href="/advocate/profile" className="relative mt-5 flex items-center justify-center gap-2 rounded-xl bg-brand py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep">
        <EditIcon size={20} /> Update Profile
      </Link>
    </section>
  );
}
