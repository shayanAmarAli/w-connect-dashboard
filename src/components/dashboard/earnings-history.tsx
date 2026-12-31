"use client";

import { useState } from "react";
import {
  AccountBalanceWalletIcon,
  ArrowUpwardIcon,
  BarChartIcon,
  CalendarMonthIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExpandMoreIcon,
  ListAltIcon,
  PaymentsIcon,
  ScheduleIcon,
  SendMoneyIcon,
  SyncIcon,
  VisibilityIcon,
} from "../icons";
import { formatDate, formatPkr, formatTime } from "@/lib/format";
import type { EarningsPeriod } from "./earnings-periods";
import { MoneyStatusChip } from "./payouts";
import { pkr, signedPkr } from "./payouts-data";
import { Card, Chip, StatCard } from "./ui";
import type { EntryType, LedgerRow, monthSummary } from "./wallet-view";

// Earnings History (screen 51): the full wallet ledger (design-variants B7), from the wallet API (wallet-view.ts).

export function HistoryStats({ available, summary }: { available: number; summary: ReturnType<typeof monthSummary> }) {
  const note = (t: string) => <p className="mt-0.5 text-sm text-muted">{t}</p>;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      <StatCard icon={<AccountBalanceWalletIcon size={30} />} tile="bg-[#e2f3e9] text-brand" label="Total Earnings" value={formatPkr(summary.earned)} trend={summary.trend}>{note("This Month")}</StatCard>
      <StatCard icon={<SendMoneyIcon size={30} />} tile="bg-[#e1edff] text-[#2563c9]" label="Withdrawn Amount" value={formatPkr(summary.withdrawn)}>{note("This Month")}</StatCard>
      <StatCard icon={<ScheduleIcon size={30} />} tile="bg-[#fff4d9] text-[#c98a00]" label="Available Balance" value={formatPkr(available)}>{note("Ready for Withdrawal")}</StatCard>
      <StatCard icon={<ListAltIcon size={30} />} tile="bg-[#efe8ff] text-[#6d3fd1]" label="Total Transactions" value={summary.count}>{note("This Month")}</StatCard>
    </div>
  );
}

const TABS: { key: EntryType | "All"; label: string; icon: React.ReactNode }[] = [
  { key: "All", label: "All Transactions", icon: <ListAltIcon size={20} /> },
  { key: "Earning", label: "Earnings", icon: <PaymentsIcon size={20} /> },
  { key: "Withdrawal", label: "Withdrawals", icon: <SendMoneyIcon size={20} /> },
  { key: "Adjustment", label: "Adjustments", icon: <SyncIcon size={20} /> },
];

function TypeChip({ type }: { type: EntryType }) {
  switch (type) {
    case "Earning":
      return <Chip tone="green" icon={<ArrowUpwardIcon size={16} className="rotate-180" />}>Earning</Chip>;
    case "Withdrawal":
      return <Chip tone="red" icon={<ArrowUpwardIcon size={16} />}>Withdrawal</Chip>;
    case "Adjustment":
      return <Chip tone="amber" icon={<SyncIcon size={16} />}>Adjustment</Chip>;
  }
}

const PAGE_SIZE = 5;
const th = "px-3 py-3 text-left font-semibold whitespace-nowrap text-navy";
const td = "px-3 py-3 align-middle";

// shortcut: the API has no date filter or entry detail, so the table shows the whole ledger and Date range and View carry
// data-pending; wire them if the wallet API adds either.
export function LedgerTable({ rows: all }: { rows: LedgerRow[] }) {
  const [tab, setTab] = useState<EntryType | "All">("All");
  const [page, setPage] = useState(1);
  const rows = all.filter((e) => tab === "All" || e.type === tab);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const shown = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pageBtn = "flex size-9 items-center justify-center rounded-full border border-line font-semibold text-navy hover:border-brand disabled:opacity-40 disabled:hover:border-line";

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line p-3">
        <div role="group" aria-label="Filter transactions" className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <button
                key={t.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setTab(t.key);
                  setPage(1);
                }}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold ${active ? "border-brand bg-brand text-white [&_svg]:text-white" : "border-line bg-white text-ink hover:border-brand [&_svg]:text-brand"}`}
              >
                {t.icon}
                {t.label}
              </button>
            );
          })}
        </div>
        <button type="button" data-pending="Date ranges" className="inline-flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm text-ink">
          <CalendarMonthIcon size={18} className="text-brand" /> All time <ExpandMoreIcon size={18} />
        </button>
      </div>
      <div className="overflow-x-auto px-2">
        <table className="w-full min-w-[760px] text-[14px]">
          <thead className="border-b border-line bg-[#f4faf6]">
            <tr>
              {["Date", "Description", "Type", "Amount", "Status", "Details"].map((h) => <th key={h} className={th}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {shown.map((e) => (
              <tr key={e.id} className="border-b border-line/70 last:border-0">
                <td className={`${td} whitespace-nowrap`}>{formatDate(e.at)} • {formatTime(e.at)}</td>
                <td className={td}>{e.description}</td>
                <td className={td}><TypeChip type={e.type} /></td>
                <td className={`${td} font-semibold whitespace-nowrap ${e.amount < 0 ? "text-[#c62828]" : "text-[#137a46]"}`}>{signedPkr(e.amount)}</td>
                <td className={td}><MoneyStatusChip status={e.status} /></td>
                <td className={td}>
                  <button type="button" data-pending="Transaction details" aria-label={`View ${e.description}, ${formatDate(e.at)}`} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-[13px] font-medium text-navy hover:border-brand">
                    <VisibilityIcon size={16} className="text-navy" /> View
                  </button>
                </td>
              </tr>
            ))}
            {shown.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-muted">No transactions yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <nav aria-label="Transactions pages" className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => setPage(page - 1)} className={pageBtn}><ChevronLeftIcon size={20} /></button>
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`Page ${n}`}
              aria-current={n === page ? "page" : undefined}
              onClick={() => setPage(n)}
              className={n === page ? "flex size-9 items-center justify-center rounded-full bg-brand font-semibold text-white" : pageBtn}
            >
              {n}
            </button>
          ))}
          <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => setPage(page + 1)} className={pageBtn}><ChevronRightIcon size={20} /></button>
        </div>
        <p className="text-sm text-ink">
          {rows.length ? `Showing ${(page - 1) * PAGE_SIZE + 1}–${(page - 1) * PAGE_SIZE + shown.length} of ${rows.length} transactions` : "No transactions"}
        </p>
      </nav>
    </section>
  );
}

// Compact version of Earnings' overview chart for the right rail: this month's running total (wallet-view.ts).
export function EarningsMiniChart({ period }: { period: EarningsPeriod }) {
  const W = 380, H = 210, L = 44, R = 366, T = 14, B = 180;
  const x = (f: number) => L + f * (R - L);
  const y = (k: number) => B - (k / period.max) * (B - T);
  const pts = period.points.map((p) => [x(p.x), y(p.k)] as const);
  const line = pts.map(([px, py], i) => `${i ? "L" : "M"}${px},${py}`).join(" ");
  const [tx, ty] = pts[period.tip];
  const tip = period.points[period.tip];

  return (
    <Card icon={<BarChartIcon size={26} />} title="Earnings Overview">
      <div className="px-3 pb-3">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={period.description} className="h-auto w-full">
          <defs>
            <linearGradient id="history-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1a8a57" stopOpacity="0.24" />
              <stop offset="1" stopColor="#1a8a57" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={L} x2={R} y1={y(f * period.max)} y2={y(f * period.max)} stroke="#e8efeb" />
              <text x={L - 8} y={y(f * period.max) + 4} textAnchor="end" fontSize="12" fill="#3c424c">{f * period.max}k</text>
            </g>
          ))}
          {period.ticks.map((t) => (
            <text key={t.label} x={x(t.x)} y={H - 8} textAnchor="middle" fontSize="12" fill="#3c424c">{t.label}</text>
          ))}
          <path d={`${line} L${pts[pts.length - 1][0]},${B} L${pts[0][0]},${B} Z`} fill="url(#history-area)" />
          <path d={line} fill="none" stroke="#137a46" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1={tx} x2={tx} y1={ty} y2={B} stroke="#137a46" strokeDasharray="4 4" />
          {pts.map(([px, py], i) => (
            <circle key={i} cx={px} cy={py} r={i === period.tip ? 5.5 : 4} fill={i === period.tip ? "#137a46" : "#fff"} stroke="#137a46" strokeWidth="2.5" />
          ))}
          <g transform={`translate(${Math.min(Math.max(tx - 116, 0), W - 104)},${Math.max(ty - 21, 0)})`}>
            <rect width="104" height="42" rx="8" fill="#fff" stroke="#dfe7e2" />
            <text x="52" y="18" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1a1d24">{pkr(tip.k * 1000)}</text>
            <text x="52" y="34" textAnchor="middle" fontSize="11.5" fill="#3c424c">{tip.label}</text>
          </g>
        </svg>
      </div>
    </Card>
  );
}
