import Link from "next/link";
import {
  AccountBalanceWalletIcon,
  ArrowUpwardIcon,
  BalanceIcon,
  BarChartIcon,
  CalendarMonthIcon,
  CheckCircleIcon,
  EditIcon,
  ExpandMoreIcon,
  FolderIcon,
  ScheduleIcon,
  StarIcon,
  VideocamIcon,
} from "../icons";
import { UPCOMING, dateParts } from "./appointments-data";

import { CASES } from "./sample-data";
import { Avatar, Card, Chip, StatCard, StatusChip, ViewAll } from "./ui";

// Advocate dashboard home (screen 31). Sample data copied from the mockup.

const STATS = [
  { label: "Total Appointments", value: "24", trend: "+12%", icon: <CalendarMonthIcon size={30} />, tile: "bg-[#e2f3e9] text-brand", trendColor: "text-[#14894a]" },
  { label: "Pending Cases", value: "8", trend: "+1%", icon: <FolderIcon size={30} />, tile: "bg-[#e1edff] text-[#2563c9]", trendColor: "text-[#14894a]" },
  { label: "Total Earnings", value: "PKR 125,000", trend: "+8%", icon: <AccountBalanceWalletIcon size={30} />, tile: "bg-[#efe8ff] text-[#6d3fd1]", trendColor: "text-[#14894a]" },
  { label: "Average Rating", value: "4.8", trend: "+0.2", icon: <StarIcon size={30} />, tile: "bg-[#fff4d9] text-[#e0a100]", trendColor: "text-[#c98a00]" },
];

export function StatRow() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {STATS.map((s) => (
        <StatCard key={s.label} icon={s.icon} tile={s.tile} label={s.label} value={s.value} trend={s.trend} trendClass={s.trendColor} />
      ))}
    </div>
  );
}

// The next three upcoming appointments from the shared sample list (soonest first).
export function UpcomingAppointments() {
  return (
    <Card icon={<CalendarMonthIcon size={26} />} title="Upcoming Appointments" action={<ViewAll href="/advocate/appointments" />}>
      <ul className="px-4 pb-2">
        {UPCOMING.slice(0, 3).map((a) => {
          const d = dateParts(a.date);
          return (
            <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-line py-3 last:border-0">
              <span className="flex w-[124px] shrink-0 items-center gap-2.5 rounded-xl bg-[#eef7f1] px-3 py-2 text-[13px] leading-tight text-ink">
                <ScheduleIcon size={20} className="text-brand" />
                <span>{d.weekday}, {d.month} {d.day}<br />{a.start}</span>
              </span>
              <span className="flex min-w-[180px] flex-1 items-center gap-3">
                <Avatar name={a.client.name} photo={a.client.photo} size={48} />
                <span className="min-w-0">
                  <span className="block font-heading text-[15px] font-bold text-navy">{a.client.name}</span>
                  <span className="block text-[13px] text-body">{a.area} • Consultation</span>
                </span>
              </span>
              <StatusChip status={a.status} />
              <span className="flex gap-2">
                {a.status === "Confirmed" && a.mode === "Video Call" && (
                  <Link href={`/advocate/appointments/${a.id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-1.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
                    <VideocamIcon size={18} /> Join
                  </Link>
                )}
                <Link href={`/advocate/appointments/${a.id}`} className="rounded-lg border-[1.5px] border-brand px-3.5 py-1.5 font-heading text-sm font-bold text-brand hover:bg-mint">
                  View
                </Link>
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

const CASE_TONE = { "In Progress": "blue", Pending: "amber", "On Hold": "orange", Resolved: "green" } as const;

export function RecentCases() {
  const th = "px-3 py-2.5 text-left font-semibold whitespace-nowrap text-ink";
  const td = "px-3 py-3";
  return (
    <Card icon={<BalanceIcon size={26} />} title="Recent Cases" action={<ViewAll href="/advocate/cases" />}>
      <div className="overflow-x-auto px-2 pb-2">
        <table className="w-full min-w-[540px] text-[14px]">
          <thead className="border-b border-line bg-[#f7faf8]">
            <tr>
              {["Case ID", "Case Title", "Status", "Last Update", "Action"].map((h) => <th key={h} className={th}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {CASES.slice(0, 3).map((c) => (
              <tr key={c.id} className="border-b border-line/70 last:border-0">
                <td className={`${td} whitespace-nowrap`}>{c.ref}</td>
                <td className={td}>{c.title}</td>
                <td className={td}><Chip tone={CASE_TONE[c.status]}>{c.status}</Chip></td>
                <td className={`${td} whitespace-nowrap`}>{c.lastUpdate.split(" · ")[0]}</td>
                <td className={td}>
                  <Link href={`/advocate/cases/${c.id}`} className="rounded-lg border-[1.5px] border-brand px-3 py-1 font-heading text-sm font-bold text-brand hover:bg-mint">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function ProfileCard({ name, photo }: { name: string; photo: string }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-line bg-linear-to-br from-[#f2f9f5] to-[#ddf0e5] p-5 shadow-soft">
      <svg aria-hidden viewBox="0 0 200 200" className="pointer-events-none absolute -top-10 -right-10 size-48 text-white/50"><circle cx="100" cy="100" r="100" fill="currentColor" /></svg>
      <div className="relative flex items-center gap-4">
        <span className="relative shrink-0">
          <Avatar name={name} photo={photo} size={104} />
          <CheckCircleIcon size={26} className="absolute right-0 bottom-1 rounded-full bg-white text-[#14894a]" />
        </span>
        <div>
          <h2 className="font-heading text-2xl font-bold text-navy">{name}</h2>
          <p className="text-[15px] text-ink">Advocate</p>
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#d4eedd] px-3 py-1 text-sm font-semibold text-[#137a46]">
            <CheckCircleIcon size={16} /> Verified
          </span>
        </div>
      </div>
      <dl className="relative mt-5 grid grid-cols-3 divide-x divide-line text-center">
        {[["248+", "Clients"], ["4.8", "Rating"], ["5 Years", "Experience"]].map(([v, l]) => (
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

// shortcut: the period selector is not wired (only this month's sample data exists); connect it with the earnings API.
const POINTS = [62, 58, 72, 70, 80, 78, 88, 82, 98, 94, 112, 104, 115, 100];

export function EarningsSnapshot() {
  const W = 300, H = 120, L = 34, R = 296, T = 8, B = 98;
  const x = (i: number) => L + (i / (POINTS.length - 1)) * (R - L);
  const y = (k: number) => B - (k / 150) * (B - T);
  const line = POINTS.map((k, i) => `${i ? "L" : "M"}${x(i)},${y(k)}`).join(" ");
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-soft">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-heading text-[15px] font-bold text-navy">
          <BarChartIcon size={22} className="text-brand" /> Earnings Overview
        </h2>
        <button type="button" className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1 text-[13px] text-ink">
          This Month <ExpandMoreIcon size={16} />
        </button>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Earnings this month, trending up to PKR 125,000" className="h-auto min-w-0 flex-1">
          <defs>
            <linearGradient id="snapshot-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1a8a57" stopOpacity="0.25" />
              <stop offset="1" stopColor="#1a8a57" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0, 50, 100, 150].map((k) => (
            <g key={k}>
              <line x1={L} x2={R} y1={y(k)} y2={y(k)} stroke="#edf2ef" />
              <text x={L - 6} y={y(k) + 3.5} textAnchor="end" fontSize="9.5" fill="#3c424c">{k}k</text>
            </g>
          ))}
          {[["Dec 1", 0], ["Dec 8", 3.25], ["Dec 15", 6.5], ["Dec 22", 9.75], ["Dec 31", 13]].map(([l, i]) => (
            <text key={l} x={x(Number(i))} y={H - 4} textAnchor={i === 13 ? "end" : "middle"} fontSize="9.5" fill="#3c424c">{l}</text>
          ))}
          <path d={`${line} L${x(POINTS.length - 1)},${B} L${x(0)},${B} Z`} fill="url(#snapshot-area)" />
          <path d={line} fill="none" stroke="#137a46" strokeWidth="2" strokeLinejoin="round" />
          {POINTS.map((k, i) => <circle key={i} cx={x(i)} cy={y(k)} r="2.6" fill="#fff" stroke="#137a46" strokeWidth="1.6" />)}
        </svg>
        <div className="shrink-0 text-center">
          <p className="font-heading text-sm font-bold text-navy">PKR</p>
          <p className="font-heading text-2xl font-extrabold text-navy">125,000</p>
          <span className="mt-1 inline-flex items-center gap-0.5 rounded-full bg-[#dff3e7] px-2.5 py-0.5 text-sm font-semibold text-[#14894a]">
            <ArrowUpwardIcon size={15} /> +8%
          </span>
        </div>
      </div>
    </section>
  );
}
