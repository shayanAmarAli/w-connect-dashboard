import { TOTAL_EARNINGS, pkr } from "./payouts-data";

// Sample earnings per period for the Earnings chart (38), the home snapshot (31) and Reports (58), until there is an
// earnings API. Amounts are in thousands of PKR.

export const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Jan–Dec 2025. Dec is this month's ledger total (payouts-data, PKR 125,000) and Nov is 116 so Dec is the "+8%" shown
// everywhere; Jul–Dec are the Reports charts.
export const MONTHLY_K = [38, 42, 45, 50, 55, 58, 60, 72, 80, 95, 116, TOTAL_EARNINGS / 1000];

export type ChartPoint = { label: string; k: number; x: number }; // x runs 0–1 across the plot
export type EarningsPeriod = {
  label: string;
  total: number; // PKR
  trend?: string; // against the previous period of the same length, when the sample data has one
  max: number; // top of the y axis, thousands
  points: ChartPoint[];
  ticks: { label: string; x: number }[];
  tip: number; // index of the point with the tooltip
  description: string; // chart aria-label
};

const sum = (ns: number[]) => ns.reduce((s, n) => s + n, 0);

export function trendOf(now: number, before: number) {
  const pct = Math.round((now / before - 1) * 100);
  return `${pct >= 0 ? "+" : ""}${pct}%`;
}

// December 2025 by day, from the Earnings mockup.
const DAILY: [day: number, k: number][] = [[1, 16], [4, 30], [7, 44], [11, 47], [14, 45], [17, 59], [20, 78], [25, 80], [31, 88]];

function lastMonths(label: string, n: number): EarningsPeriod {
  const ks = MONTHLY_K.slice(-n);
  const before = MONTHLY_K.slice(-2 * n, -n);
  const points = ks.map((k, i) => ({ label: `${MONTH_NAMES[12 - n + i]} 2025`, k, x: i / (n - 1) }));
  const [first, last] = [points[0], points[n - 1]];
  return {
    label,
    total: sum(ks) * 1000,
    trend: before.length === n ? trendOf(sum(ks), sum(before)) : undefined,
    max: 200,
    points,
    ticks: points.map((p) => ({ label: p.label.slice(0, 3), x: p.x })),
    tip: n - 1,
    description: `Monthly earnings from ${first.label} (${pkr(first.k * 1000)}) to ${last.label} (${pkr(last.k * 1000)})`,
  };
}

export const EARNINGS_PERIODS: EarningsPeriod[] = [
  {
    label: "This Month",
    total: TOTAL_EARNINGS,
    trend: trendOf(MONTHLY_K[11], MONTHLY_K[10]),
    max: 100,
    points: DAILY.map(([d, k]) => ({ label: `Dec ${d}`, k, x: (d - 1) / 30 })),
    ticks: [1, 7, 14, 21, 31].map((d) => ({ label: `Dec ${d}`, x: (d - 1) / 30 })),
    tip: 6,
    description: "Earnings this month, rising from PKR 16,000 on Dec 1 to PKR 88,000 on Dec 31",
  },
  lastMonths("Last 3 Months", 3),
  lastMonths("Last 6 Months", 6),
  lastMonths("1 Year", 12),
];
