"use client";

import { useState } from "react";
import { ArrowUpwardIcon, BarChartIcon, ExpandMoreIcon } from "../icons";
import { EARNINGS_PERIODS, type ChartPoint, type EarningsPeriod } from "./earnings-periods";
import { pkr } from "./payouts-data";
import { Card } from "./ui";

// The period switches on Earnings (38) and the home snapshot (31). Earnings gets its periods from the wallet ledger
// (wallet-view.ts); the home snapshot still shows the sample series from earnings-periods.ts.

export function EarningsOverview({ periods }: { periods: EarningsPeriod[] }) {
  const [selected, setSelected] = useState(0);
  const period = periods[selected];
  const W = 700, H = 230, L = 50, R = 672, T = 16, B = 196;
  const x = (f: number) => L + f * (R - L);
  const y = (k: number) => B - (k / period.max) * (B - T);
  const pts = period.points.map((p) => [x(p.x), y(p.k)] as const);
  const line = pts.map(([px, py], i) => `${i ? "L" : "M"}${px},${py}`).join(" ");
  const [tx, ty] = pts[period.tip];
  const tip = period.points[period.tip];
  const toggle = (i: number, extra: string) => (
    <button key={i} type="button" aria-pressed={i === selected} onClick={() => setSelected(i)} className={extra}>
      {periods[i].label}
    </button>
  );

  return (
    <Card
      icon={<BarChartIcon size={26} />}
      title="Earnings Overview"
      action={
        <div role="group" aria-label="Earnings period" className="flex flex-wrap items-center gap-2">
          <div className="flex max-w-full overflow-x-auto rounded-full bg-[#eef6f1] p-0.5 text-[13px] whitespace-nowrap">
            {[0, 1, 2].map((i) => toggle(i, `rounded-full px-3 py-1.5 font-medium ${i === selected ? "bg-brand text-white" : "text-ink hover:text-brand"}`))}
          </div>
          {toggle(3, `rounded-full border px-3 py-1.5 text-[13px] font-medium ${selected === 3 ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:text-brand"}`)}
        </div>
      }
    >
      <div className="px-4 pt-3 pb-4">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={period.description} className="h-auto w-full">
          <defs>
            <linearGradient id="earnings-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1a8a57" stopOpacity="0.28" />
              <stop offset="1" stopColor="#1a8a57" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={L} x2={R} y1={y(f * period.max)} y2={y(f * period.max)} stroke="#e8efeb" />
              <text x={L - 10} y={y(f * period.max) + 4} textAnchor="end" fontSize="13" fill="#3c424c">{f * period.max}k</text>
            </g>
          ))}
          {period.ticks.map((t) => (
            <g key={t.label}>
              <line x1={x(t.x)} x2={x(t.x)} y1={T} y2={B} stroke="#eef3f0" />
              <text x={x(t.x)} y={H - 8} textAnchor="middle" fontSize="13" fill="#3c424c">{t.label}</text>
            </g>
          ))}
          <path d={`${line} L${pts[pts.length - 1][0]},${B} L${pts[0][0]},${B} Z`} fill="url(#earnings-area)" />
          <path d={line} fill="none" stroke="#137a46" strokeWidth="2.5" strokeLinejoin="round" />
          <line x1={tx} x2={tx} y1={ty} y2={B} stroke="#137a46" strokeDasharray="4 4" />
          {pts.map(([px, py], i) => (
            <circle key={i} cx={px} cy={py} r={i === period.tip ? 6 : 4.5} fill={i === period.tip ? "#137a46" : "#fff"} stroke="#137a46" strokeWidth="2.5" />
          ))}
          {/* Kept inside the chart when the tooltip point sits at the right edge (the monthly views end on Dec). */}
          <g transform={`translate(${Math.min(Math.max(tx - 58, 0), W - 116)},${ty - 62})`}>
            <rect width="116" height="46" rx="8" fill="#fff" stroke="#dfe7e2" />
            <text x="58" y="19" textAnchor="middle" fontSize="12.5" fill="#1a1d24">{tip.label}</text>
            <text x="58" y="37" textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#1a1d24">{pkr(tip.k * 1000)}</text>
          </g>
        </svg>
      </div>
    </Card>
  );
}

// shortcut: sample series; pass wallet-view's earningsPeriods() in from the home page once it reads the wallet.
// The home mockup's own sparkline for this month (14 points across December).
const SNAPSHOT_MONTH: ChartPoint[] = [62, 58, 72, 70, 80, 78, 88, 82, 98, 94, 112, 104, 115, 100].map((k, i) => ({ label: "", k, x: i / 13 }));
const SNAPSHOT_MONTH_TICKS = ["Dec 1", "Dec 8", "Dec 15", "Dec 22", "Dec 31"].map((label, i) => ({ label, x: i / 4 }));

export function EarningsSnapshot() {
  const [selected, setSelected] = useState(0);
  const period = EARNINGS_PERIODS[selected];
  const points = selected === 0 ? SNAPSHOT_MONTH : period.points;
  const ticks = selected === 0 ? SNAPSHOT_MONTH_TICKS : period.ticks;
  const W = 300, H = 120, L = 34, R = 296, T = 8, B = 98;
  const x = (f: number) => L + f * (R - L);
  const y = (k: number) => B - (k / 150) * (B - T);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(p.x)},${y(p.k)}`).join(" ");
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-soft">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-heading text-[15px] font-bold text-navy">
          <BarChartIcon size={22} className="text-brand" /> Earnings Overview
        </h2>
        <span className="relative inline-flex">
          <select
            aria-label="Earnings period"
            value={selected}
            onChange={(e) => setSelected(Number(e.target.value))}
            className="cursor-pointer appearance-none rounded-full border border-line bg-white py-1 pr-7 pl-3 text-[13px] text-ink"
          >
            {EARNINGS_PERIODS.map((p, i) => <option key={p.label} value={i}>{p.label}</option>)}
          </select>
          <ExpandMoreIcon size={16} className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-ink" />
        </span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={selected === 0 ? "Earnings this month, trending up to PKR 125,000" : period.description} className="h-auto min-w-0 flex-1">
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
          {ticks.map((t) => (
            <text key={t.label} x={x(t.x)} y={H - 4} textAnchor={t.x === 1 ? "end" : "middle"} fontSize="9.5" fill="#3c424c">{t.label}</text>
          ))}
          <path d={`${line} L${x(points[points.length - 1].x)},${B} L${x(points[0].x)},${B} Z`} fill="url(#snapshot-area)" />
          <path d={line} fill="none" stroke="#137a46" strokeWidth="2" strokeLinejoin="round" />
          {points.map((p, i) => <circle key={i} cx={x(p.x)} cy={y(p.k)} r="2.6" fill="#fff" stroke="#137a46" strokeWidth="1.6" />)}
        </svg>
        <div className="shrink-0 text-center">
          <p className="font-heading text-sm font-bold text-navy">PKR</p>
          <p className="font-heading text-2xl font-extrabold text-navy">{period.total.toLocaleString("en-US")}</p>
          {period.trend && (
            <span className="mt-1 inline-flex items-center gap-0.5 rounded-full bg-[#dff3e7] px-2.5 py-0.5 text-sm font-semibold text-[#14894a]">
              <ArrowUpwardIcon size={15} /> {period.trend}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
