import Link from "next/link";
import {
  AccountBalanceWalletIcon,
  ArrowForwardIcon,
  BalanceIcon,
  BarChartIcon,
  CalendarMonthIcon,
  ChatIcon,
  CheckCircleIcon,
  DescriptionIcon,
  DownloadIcon,
  ExpandMoreIcon,
  GroupsIcon,
  LightbulbIcon,
  MonitorHeartIcon,
  SavingsIcon,
  SendMoneyIcon,
  ShareIcon,
  StarIcon,
  WorkspacePremiumIcon,
} from "../icons";
import { TOTAL_EARNINGS, WITHDRAWN, pkr } from "./payouts-data";
import { Card, Chip, StatCard, TipsCard, ViewAll } from "./ui";

// Reports & Analytics (screen 58) parts, plus the Your Performance card moved here from Earnings 46 (design-variants A1).
// Money figures come from payouts-data so they match Earnings and Earnings History; the rest is the mockup's sample data.

// shortcut: the period tabs and Export Report are visual only (one sample period, no export); wire them to a reports API.
const PERIODS = ["Last 30 Days", "Last 3 Months", "Last 6 Months", "This Year"];

export function PeriodBar() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div role="group" aria-label="Report period" className="flex max-w-full gap-2 overflow-x-auto pb-1">
        {PERIODS.map((p, i) => (
          <button
            key={p}
            type="button"
            aria-pressed={i === 0}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold whitespace-nowrap shadow-soft ${i === 0 ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"}`}
          >
            <CalendarMonthIcon size={18} className={i === 0 ? "text-white" : "text-navy"} /> {p}
          </button>
        ))}
      </div>
      <button type="button" className="inline-flex items-center gap-1.5 rounded-xl border-[1.5px] border-brand bg-white px-4 py-2 font-heading text-sm font-bold text-brand hover:bg-mint">
        <DownloadIcon size={18} /> Export Report <ExpandMoreIcon size={18} />
      </button>
    </div>
  );
}

export function ReportStats() {
  const stats = [
    { label: "Total Consultations", value: "48", trend: "+12%", icon: <GroupsIcon size={30} />, tile: "bg-[#e2f3e9] text-brand" },
    { label: "Total Earnings", value: pkr(TOTAL_EARNINGS), trend: "+8%", icon: <AccountBalanceWalletIcon size={30} />, tile: "bg-[#e1edff] text-[#2563c9]" },
    { label: "Withdrawn Amount", value: pkr(WITHDRAWN), trend: "+10%", icon: <SendMoneyIcon size={30} />, tile: "bg-[#efe8ff] text-[#6d3fd1]" },
    { label: "Client Reviews", value: "24", trend: "+20%", icon: <StarIcon size={30} />, tile: "bg-[#fff4d9] text-[#e0a100]" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {stats.map((s) => (
        <StatCard key={s.label} icon={s.icon} tile={s.tile} label={s.label} value={s.value} trend={s.trend} />
      ))}
    </div>
  );
}

// Jul–Dec 2025. Dec is this month's PKR 125,000, and Nov is set so Dec is the "+8%" shown everywhere (the mockup's
// 110K would be +14%, and its Consultation Trends bars disagreed with Earnings Summary).
const MONTHS: [month: string, consultations: number, earningsK: number][] = [
  ["Jul", 18, 60], ["Aug", 28, 72], ["Sep", 33, 80], ["Oct", 37, 95], ["Nov", 44, 116], ["Dec", 48, 125],
];

export function ConsultationTrends() {
  const W = 660, H = 270, L = 40, R = 610, T = 16, B = 232;
  const slot = (R - L) / MONTHS.length;
  const cx = (i: number) => L + (i + 0.5) * slot;
  const yC = (n: number) => B - (n / 50) * (B - T); // left axis: consultations 0–50
  const yE = (k: number) => B - (k / 125) * (B - T); // right axis: earnings 0–125k, same gridlines
  const line = MONTHS.map(([, n], i) => `${i ? "L" : "M"}${cx(i)},${yC(n)}`).join(" ");

  return (
    <Card
      icon={<BarChartIcon size={26} />}
      title="Consultation Trends"
      action={
        <p className="flex gap-4 text-[13px] text-ink">
          <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-[#137a46]" /> Consultations</span>
          <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-[#7c6cf0]" /> Earnings (PKR)</span>
        </p>
      }
    >
      <div className="px-3 pb-3">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Consultations per month from July to December 2025 rising from 18 to 48, and earnings rising from PKR 60,000 to PKR 125,000" className="h-auto w-full">
          {[0, 10, 20, 30, 40, 50].map((n) => (
            <g key={n}>
              <line x1={L} x2={R} y1={yC(n)} y2={yC(n)} stroke="#e8efeb" />
              <text x={L - 10} y={yC(n) + 4} textAnchor="end" fontSize="13" fill="#3c424c">{n}</text>
              <text x={R + 8} y={yC(n) + 4} fontSize="13" fill="#6d3fd1">{n * 2.5}k</text>
            </g>
          ))}
          {MONTHS.map(([m, , k], i) => (
            <g key={m}>
              <rect x={cx(i) - 17} y={yE(k)} width="34" height={B - yE(k)} rx="3" fill="#7c6cf0" fillOpacity="0.85" />
              <text x={cx(i)} y={H - 12} textAnchor="middle" fontSize="13" fill="#3c424c">{m}</text>
            </g>
          ))}
          <path d={line} fill="none" stroke="#137a46" strokeWidth="3" strokeLinejoin="round" />
          {MONTHS.map(([m, n], i) => <circle key={m} cx={cx(i)} cy={yC(n)} r="5" fill="#137a46" />)}
        </svg>
      </div>
    </Card>
  );
}

const CATEGORIES = [
  { label: "Family Law", pct: 42, color: "#137a46" },
  { label: "Property Law", pct: 28, color: "#38a3e8" },
  { label: "Criminal Law", pct: 18, color: "#7c6cf0" },
  { label: "Corporate Law", pct: 12, color: "#f08a00" },
];

export function TopCategories() {
  const starts = CATEGORIES.map((_, i) => CATEGORIES.slice(0, i).reduce((s, c) => s + c.pct, 0));
  return (
    <Card icon={<BalanceIcon size={26} />} title="Top Legal Categories">
      <div className="flex flex-wrap items-center justify-center gap-6 px-5 pt-2 pb-5">
        <svg viewBox="0 0 160 160" role="img" aria-label="Family Law 42%, Property Law 28%, Criminal Law 18%, Corporate Law 12%" className="size-[150px] shrink-0">
          <g transform="rotate(-90 80 80)">
            {CATEGORIES.map((c, i) => (
              <circle key={c.label} cx="80" cy="80" r="60" fill="none" stroke={c.color} strokeWidth="24" pathLength={100} strokeDasharray={`${c.pct} ${100 - c.pct}`} strokeDashoffset={-starts[i]} />
            ))}
          </g>
          <text x="80" y="82" textAnchor="middle" fontSize="28" fontWeight="800" fill="#142b3c">42%</text>
          <text x="80" y="102" textAnchor="middle" fontSize="12" fill="#3c424c">Family Law</text>
        </svg>
        <ul className="flex min-w-[170px] flex-col gap-2.5 text-[14px] text-ink">
          {CATEGORIES.map((c) => (
            <li key={c.label} className="flex items-center gap-2.5">
              <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: c.color }} />
              <span className="flex-1">{c.label}</span>
              <span className="font-semibold text-navy">{c.pct}%</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export function QuickInsights() {
  return <TipsCard title="Quick Insights" icon={<LightbulbIcon size={26} />} tips={["Your earnings are up by 8% this month.", "Family Law remains your top category.", "Client engagement is growing steadily."]} />;
}

// From the shared sample data: Sara Ahmed's latest message (messages-data), Case Brief.pdf (sample-data) and her
// completed consultation (appointments). The mockup's "Case Update.pdf" isn't in the documents list.
const ACTIVITY = [
  { text: "New message from Sara Ahmed", when: "Dec 16, 2025 • 11:24 AM", icon: <ChatIcon size={22} />, chip: <Chip tone="blue" icon={<CheckCircleIcon size={16} />}>Unread</Chip> },
  {
    text: "Document shared: Case Brief.pdf",
    when: "Dec 15, 2025 • 11:20 AM",
    icon: <DescriptionIcon size={22} />,
    // Purple isn't one of the shared Chip tones; same shape as Chip.
    chip: <Chip tone="purple" icon={<ShareIcon size={16} />}>Shared</Chip>,
  },
  { text: "Consultation completed with Sara Ahmed", when: "Dec 14, 2025 • 03:45 PM", icon: <CalendarMonthIcon size={22} />, chip: <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Completed</Chip> },
];

export function ReportActivity() {
  return (
    <Card icon={<MonitorHeartIcon size={26} />} title="Recent Activity" action={<ViewAll href="/advocate/notifications" />}>
      <ul className="px-5 pb-2">
        {ACTIVITY.map((a) => (
          <li key={a.text} className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line py-3 text-[14px] last:border-0">
            <span className="text-brand">{a.icon}</span>
            <span className="min-w-[180px] flex-1 text-ink">{a.text}</span>
            <span className="text-[13px] whitespace-nowrap text-body">{a.when}</span>
            {a.chip}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function EarningsSummary() {
  const W = 440, H = 210, L = 10, R = 430, T = 28, B = 178;
  const slot = (R - L) / MONTHS.length;
  const y = (k: number) => B - (k / 125) * (B - T);
  return (
    <Card icon={<SavingsIcon size={26} />} title="Earnings Summary">
      <div className="px-3 pb-3">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Monthly earnings: July PKR 60,000, August 72,000, September 80,000, October 95,000, November 116,000, December 125,000" className="h-auto w-full">
          <defs>
            <linearGradient id="summary-bar" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#2fae6e" />
              <stop offset="1" stopColor="#a8e2c2" />
            </linearGradient>
          </defs>
          <line x1={L} x2={R} y1={B} y2={B} stroke="#dfe7e2" />
          {MONTHS.map(([m, , k], i) => {
            const x = L + i * slot + slot / 2;
            return (
              <g key={m}>
                <rect x={x - 22} y={y(k)} width="44" height={B - y(k)} rx="5" fill="url(#summary-bar)" />
                <text x={x} y={y(k) - 8} textAnchor="middle" fontSize="13" fontWeight="600" fill="#142b3c">{k}K</text>
                <text x={x} y={H - 8} textAnchor="middle" fontSize="13" fill="#3c424c">{m}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </Card>
  );
}

// From Earnings 46 (design-variants A1). Trophy isn't in icons.tsx, so the premium badge stands in for it.
export function YourPerformance() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-line bg-linear-to-br from-[#f4faf6] to-[#dff0e6] p-5 shadow-soft">
      <svg aria-hidden viewBox="0 0 120 100" className="pointer-events-none absolute right-3 bottom-3 hidden w-[110px] sm:block">
        {[20, 38, 56, 74].map((h, i) => <rect key={h} x={8 + i * 26} y={92 - h} width="18" height={h} rx="3" fill="#1a8a57" fillOpacity={0.45 + i * 0.15} />)}
        <path d="M6 66 L40 44 L62 54 L104 14" fill="none" stroke="#137a46" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M90 12 L106 12 L106 28" fill="none" stroke="#137a46" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div className="relative sm:pr-32">
        <h2 className="flex items-center gap-2.5 font-heading text-lg font-bold text-navy">
          <span className="flex size-10 items-center justify-center rounded-full bg-[#fff4d9] text-[#c98a00]"><WorkspacePremiumIcon size={24} /></span>
          Your Performance
        </h2>
        <p className="mt-2 text-[15px] text-ink">You have earned 8% more this month compared to last month.</p>
        <Link href="/advocate/earnings" className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2 font-heading text-sm font-bold text-white hover:bg-brand-deep">
          View Details <ArrowForwardIcon size={18} />
        </Link>
      </div>
    </section>
  );
}
