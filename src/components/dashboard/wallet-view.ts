import type { WalletEntry, Withdrawal, WithdrawalStatus } from "@/lib/api/wallet";
import { formatPkr, pktDay } from "@/lib/format";
import { type EarningsPeriod, MONTH_NAMES, trendOf } from "./earnings-periods";

// Turns the wallet API's ledger into what Earnings (38), Earnings History (51) and Payouts (48) show. Pure, so the server
// page computes it once and passes plain values to the client charts and tables. Months are Pakistan calendar months.

export type EntryType = "Earning" | "Withdrawal" | "Adjustment";
/** A withdrawal row carries its withdrawal's status; every other entry is final, so "completed". */
export type RowStatus = WithdrawalStatus | "completed";

export type LedgerRow = { id: string; at: string; description: string; type: EntryType; amount: number; status: RowStatus };

const DESCRIPTION: Record<WalletEntry["kind"], [string, EntryType]> = {
  settlement: ["Consultation earnings", "Earning"],
  commission: ["Platform commission", "Adjustment"],
  withdrawal: ["Withdrawal to bank", "Withdrawal"],
  withdrawal_reversal: ["Withdrawal returned to balance", "Adjustment"],
  adjustment: ["Balance adjustment", "Adjustment"],
};

export function ledgerRows(entries: WalletEntry[], withdrawals: Withdrawal[]): LedgerRow[] {
  const statusOf = new Map(withdrawals.map((w) => [w.id, w.status]));
  return entries.map((e, i) => {
    const [description, type] = DESCRIPTION[e.kind] ?? ["Balance adjustment", "Adjustment"];
    return {
      id: `${e.at}-${i}`,
      at: e.at,
      description: e.note ? `${description} (${e.note})` : description,
      type,
      amount: e.deltaPkr,
      status: e.kind === "withdrawal" && e.withdrawalId ? (statusOf.get(e.withdrawalId) ?? "requested") : "completed",
    };
  });
}

const month = (iso: string) => pktDay(iso).slice(0, 7); // "2026-12"

function shiftMonth(key: string, by: number) {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

const earnedIn = (entries: WalletEntry[], key: string) => entries.filter((e) => e.kind === "settlement" && month(e.at) === key).reduce((s, e) => s + e.deltaPkr, 0);

/** This month's figures for the stat cards. `trend` only when last month had earnings and this month isn't lower. */
export function monthSummary(entries: WalletEntry[], now = Date.now()) {
  const key = month(new Date(now).toISOString());
  const earned = earnedIn(entries, key);
  const before = earnedIn(entries, shiftMonth(key, -1));
  const thisMonth = entries.filter((e) => month(e.at) === key);
  return {
    earned,
    trend: before > 0 && earned >= before ? trendOf(earned, before) : undefined,
    withdrawn: thisMonth.filter((e) => e.kind === "withdrawal").reduce((s, e) => s - e.deltaPkr, 0), // from 0, never -0
    count: thisMonth.length,
  };
}

/** Smallest of 1, 2, 4, 8 × 10ⁿ at or above `k`, for the chart's y axis (thousands of PKR): its quarter gridlines stay round. */
export function niceMax(k: number) {
  if (k <= 0) return 10;
  const p = 10 ** Math.floor(Math.log10(k));
  return [1, 2, 4, 8, 10].map((f) => f * p).find((v) => v >= k) ?? 10 * p;
}

const monthLabel = (key: string) => `${MONTH_NAMES[Number(key.slice(5)) - 1]} ${key.slice(0, 4)}`;

/** Earnings chart periods: this month by day (running total), then the last 3, 6 and 12 months by month. */
export function earningsPeriods(entries: WalletEntry[], now = Date.now()): EarningsPeriod[] {
  const today = pktDay(new Date(now).toISOString());
  const key = today.slice(0, 7);
  const [y, m] = key.split("-").map(Number);
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const settlements = entries.filter((e) => e.kind === "settlement");

  let running = 0;
  const daily = Array.from({ length: Number(today.slice(8)) }, (_, i) => {
    const day = `${key}-${String(i + 1).padStart(2, "0")}`;
    running += settlements.filter((e) => pktDay(e.at) === day).reduce((s, e) => s + e.deltaPkr, 0);
    return { label: `${MONTH_NAMES[m - 1]} ${i + 1}`, k: running / 1000, x: days > 1 ? i / (days - 1) : 0 };
  });
  const monthTotal = earnedIn(entries, key);
  const thisMonth: EarningsPeriod = {
    label: "This Month",
    total: monthTotal,
    trend: monthSummary(entries, now).trend,
    max: niceMax(Math.max(...daily.map((p) => p.k))),
    points: daily,
    ticks: [1, 8, 15, 22, days].map((d) => ({ label: `${MONTH_NAMES[m - 1]} ${d}`, x: (d - 1) / (days - 1) })),
    tip: daily.length - 1,
    description: `Earnings this month: ${formatPkr(monthTotal)} so far`,
  };

  const lastMonths = (label: string, n: number): EarningsPeriod => {
    const keys = Array.from({ length: n }, (_, i) => shiftMonth(key, i - n + 1));
    const sums = keys.map((k) => earnedIn(entries, k));
    const before = keys.map((k) => earnedIn(entries, shiftMonth(k, -n))).reduce((s, v) => s + v, 0);
    const total = sums.reduce((s, v) => s + v, 0);
    const points = keys.map((k, i) => ({ label: monthLabel(k), k: sums[i] / 1000, x: i / (n - 1) }));
    return {
      label,
      total,
      trend: before > 0 && total >= before ? trendOf(total, before) : undefined,
      max: niceMax(Math.max(...points.map((p) => p.k))),
      points,
      ticks: points.map((p) => ({ label: p.label.slice(0, 3), x: p.x })),
      tip: n - 1,
      description: `Monthly earnings from ${points[0].label} to ${points[n - 1].label}: ${formatPkr(total)} in total`,
    };
  };

  return [thisMonth, lastMonths("Last 3 Months", 3), lastMonths("Last 6 Months", 6), lastMonths("1 Year", 12)];
}
