"use client";

import { createContext, useContext, useState } from "react";
import {
  AccountBalanceWalletIcon,
  BarChartIcon,
  CalendarMonthIcon,
  DownloadIcon,
  ExpandMoreIcon,
  GroupsIcon,
  SavingsIcon,
  SendMoneyIcon,
  StarIcon,
} from "../icons";
import { MONTHLY_K, MONTH_NAMES, trendOf } from "./earnings-periods";
import { WITHDRAWN, pkr } from "./payouts-data";
import { Card, StatCard } from "./ui";

// The Reports (58) parts that follow the selected period: the period bar, the stats and the two monthly charts.
// Jan–Dec 2025 sample data, one value per month. Earnings are earnings-periods' MONTHLY_K and Dec withdrawals are this
// month's ledger (payouts-data); Nov is set so the Last 30 Days trends are the mockup's +12%, +8%, +10% and +20%.
const CONSULTATIONS = [10, 12, 14, 15, 16, 17, 18, 28, 33, 37, 43, 48];
const WITHDRAWN_K = [20, 30, 35, 40, 45, 50, 50, 60, 70, 80, 68, WITHDRAWN / 1000];
const REVIEWS = [6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 24];

// `chart` is how many months the charts show: the 30-day view keeps the mockup's six-month trend.
const PERIODS = [
  { label: "Last 30 Days", months: 1, chart: 6 },
  { label: "Last 3 Months", months: 3, chart: 3 },
  { label: "Last 6 Months", months: 6, chart: 6 },
  { label: "This Year", months: 12, chart: 12 },
];

const PeriodContext = createContext<[number, (i: number) => void]>([0, () => {}]);

export function ReportPeriodProvider({ children }: { children: React.ReactNode }) {
  return <PeriodContext value={useState(0)}>{children}</PeriodContext>;
}

function usePeriod() {
  const p = PERIODS[useContext(PeriodContext)[0]];
  const months = MONTH_NAMES.map((m, i) => ({ m, consultations: CONSULTATIONS[i], earningsK: MONTHLY_K[i] })).slice(-p.chart);
  return { ...p, chartMonths: months };
}

const sum = (ns: number[]) => ns.reduce((s, n) => s + n, 0);

// The period's total and its change against the previous period of the same length (none for This Year: no 2024 data).
function total(series: number[], n: number) {
  const now = sum(series.slice(-n));
  const before = series.slice(-2 * n, -n);
  return { now, trend: before.length === n ? trendOf(now, sum(before)) : undefined };
}

export function PeriodBar() {
  const [selected, setSelected] = useContext(PeriodContext);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div role="group" aria-label="Report period" className="flex max-w-full gap-2 overflow-x-auto pb-1">
        {PERIODS.map((p, i) => (
          <button
            key={p.label}
            type="button"
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold whitespace-nowrap shadow-soft ${i === selected ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"}`}
          >
            <CalendarMonthIcon size={18} className={i === selected ? "text-white" : "text-navy"} /> {p.label}
          </button>
        ))}
      </div>
      {/* shortcut: no export exists yet (data-pending shows a notice); generate the file with a reports API. */}
      <button type="button" data-pending="Report export" className="inline-flex items-center gap-1.5 rounded-xl border-[1.5px] border-brand bg-white px-4 py-2 font-heading text-sm font-bold text-brand hover:bg-mint">
        <DownloadIcon size={18} /> Export Report <ExpandMoreIcon size={18} />
      </button>
    </div>
  );
}

export function ReportStats() {
  const { months } = usePeriod();
  const consultations = total(CONSULTATIONS, months);
  const earnings = total(MONTHLY_K, months);
  const withdrawn = total(WITHDRAWN_K, months);
  const reviews = total(REVIEWS, months);
  const stats = [
    { label: "Total Consultations", value: String(consultations.now), trend: consultations.trend, icon: <GroupsIcon size={30} />, tile: "bg-[#e2f3e9] text-brand" },
    { label: "Total Earnings", value: pkr(earnings.now * 1000), trend: earnings.trend, icon: <AccountBalanceWalletIcon size={30} />, tile: "bg-[#e1edff] text-[#2563c9]" },
    { label: "Withdrawn Amount", value: pkr(withdrawn.now * 1000), trend: withdrawn.trend, icon: <SendMoneyIcon size={30} />, tile: "bg-[#efe8ff] text-[#6d3fd1]" },
    { label: "Client Reviews", value: String(reviews.now), trend: reviews.trend, icon: <StarIcon size={30} />, tile: "bg-[#fff4d9] text-[#e0a100]" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {stats.map((s) => (
        <StatCard key={s.label} icon={s.icon} tile={s.tile} label={s.label} value={s.value} trend={s.trend} />
      ))}
    </div>
  );
}

export function ConsultationTrends() {
  const MONTHS = usePeriod().chartMonths;
  const W = 660, H = 270, L = 40, R = 610, T = 16, B = 232;
  const slot = (R - L) / MONTHS.length;
  const cx = (i: number) => L + (i + 0.5) * slot;
  const yC = (n: number) => B - (n / 50) * (B - T); // left axis: consultations 0–50
  const yE = (k: number) => B - (k / 125) * (B - T); // right axis: earnings 0–125k, same gridlines
  const line = MONTHS.map((d, i) => `${i ? "L" : "M"}${cx(i)},${yC(d.consultations)}`).join(" ");
  const [first, last] = [MONTHS[0], MONTHS[MONTHS.length - 1]];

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
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`Consultations per month from ${first.m} to ${last.m} 2025 going from ${first.consultations} to ${last.consultations}, and earnings from ${pkr(first.earningsK * 1000)} to ${pkr(last.earningsK * 1000)}`}
          className="h-auto w-full"
        >
          {[0, 10, 20, 30, 40, 50].map((n) => (
            <g key={n}>
              <line x1={L} x2={R} y1={yC(n)} y2={yC(n)} stroke="#e8efeb" />
              <text x={L - 10} y={yC(n) + 4} textAnchor="end" fontSize="13" fill="#3c424c">{n}</text>
              <text x={R + 8} y={yC(n) + 4} fontSize="13" fill="#6d3fd1">{n * 2.5}k</text>
            </g>
          ))}
          {MONTHS.map((d, i) => (
            <g key={d.m}>
              <rect x={cx(i) - 17} y={yE(d.earningsK)} width="34" height={B - yE(d.earningsK)} rx="3" fill="#7c6cf0" fillOpacity="0.85" />
              <text x={cx(i)} y={H - 12} textAnchor="middle" fontSize="13" fill="#3c424c">{d.m}</text>
            </g>
          ))}
          <path d={line} fill="none" stroke="#137a46" strokeWidth="3" strokeLinejoin="round" />
          {MONTHS.map((d, i) => <circle key={d.m} cx={cx(i)} cy={yC(d.consultations)} r="5" fill="#137a46" />)}
        </svg>
      </div>
    </Card>
  );
}

export function EarningsSummary() {
  const MONTHS = usePeriod().chartMonths;
  const W = 440, H = 210, L = 10, R = 430, T = 28, B = 178;
  const slot = (R - L) / MONTHS.length;
  const bar = Math.min(44, slot * 0.6); // a full year narrows the bars and labels to fit
  const font = MONTHS.length > 6 ? 11 : 13;
  const y = (k: number) => B - (k / 125) * (B - T);
  return (
    <Card icon={<SavingsIcon size={26} />} title="Earnings Summary">
      <div className="px-3 pb-3">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Monthly earnings: ${MONTHS.map((d) => `${d.m} ${pkr(d.earningsK * 1000)}`).join(", ")}`} className="h-auto w-full">
          <defs>
            <linearGradient id="summary-bar" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#2fae6e" />
              <stop offset="1" stopColor="#a8e2c2" />
            </linearGradient>
          </defs>
          <line x1={L} x2={R} y1={B} y2={B} stroke="#dfe7e2" />
          {MONTHS.map((d, i) => {
            const x = L + i * slot + slot / 2;
            return (
              <g key={d.m}>
                <rect x={x - bar / 2} y={y(d.earningsK)} width={bar} height={B - y(d.earningsK)} rx="5" fill="url(#summary-bar)" />
                <text x={x} y={y(d.earningsK) - 8} textAnchor="middle" fontSize={font} fontWeight="600" fill="#142b3c">{d.earningsK}K</text>
                <text x={x} y={H - 8} textAnchor="middle" fontSize={font} fill="#3c424c">{d.m}</text>
              </g>
            );
          })}
        </svg>
      </div>
    </Card>
  );
}
