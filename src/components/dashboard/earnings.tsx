import Link from "next/link";
import {
  AccountBalanceWalletIcon,
  ArrowForwardIcon,
  CalendarMonthIcon,
  CheckCircleIcon,
  GavelIcon,
  InfoIcon,
  PaymentsIcon,
  ReceiptLongIcon,
  SendIcon,
  TrendingUpIcon,
} from "../icons";
import { LEDGER, signedPkr } from "./payouts-data";
import { Card, Chip, StatCard, ViewAll } from "./ui";

// Earnings page parts (screen 38, chosen over 44 and 46; see design-variants A1). Sample data copied from the mockup.

const KPIS = [
  { label: "Total Earnings", value: "PKR 125,000", trend: "+8%", icon: <TrendingUpIcon size={30} />, tile: "bg-[#e2f3e9] text-brand" },
  { label: "Consultation Fees", value: "PKR 85,000", trend: "+10%", icon: <CalendarMonthIcon size={30} />, tile: "bg-[#e1edff] text-[#2563c9]" },
  { label: "Service Charges", value: "PKR 40,000", trend: "+6%", icon: <GavelIcon size={30} />, tile: "bg-[#efe8ff] text-[#6d3fd1]" },
];

export function KpiRow() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {KPIS.map((k) => (
        <StatCard key={k.label} icon={k.icon} tile={k.tile} label={k.label} value={k.value} trend={k.trend}>
          <p className="mt-0.5 text-sm text-muted">This Month</p>
        </StatCard>
      ))}
      <StatCard icon={<AccountBalanceWalletIcon size={30} />} tile="bg-[#fff4d9] text-[#c98a00]" label="Available Balance" value="PKR 72,500">
        <Link href="/advocate/payouts/withdraw" className="mt-2 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-mint">
          Request Withdrawal <ArrowForwardIcon size={16} />
        </Link>
      </StatCard>
    </div>
  );
}

// The newest four ledger entries (payouts-data.ts); the full ledger is Earnings History (51).
const TXNS = LEDGER.slice(0, 4);

const th = "px-3 py-2.5 text-left font-semibold whitespace-nowrap text-ink";
const td = "px-3 py-3 align-middle";

export function RecentTransactions() {
  return (
    <Card icon={<ReceiptLongIcon size={26} />} title="Recent Transactions" action={<ViewAll href="/advocate/earnings/history" />}>
      <div className="overflow-x-auto px-2 pb-2">
        <table className="w-full min-w-[520px] text-[14px]">
          <thead className="border-b border-line">
            <tr>
              {["Date", "Description", "Amount", "Status"].map((h) => <th key={h} className={th}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {TXNS.map((t) => (
              <tr key={t.id} className="border-b border-line/70 last:border-0">
                <td className={`${td} whitespace-nowrap`}>{t.date}</td>
                <td className={td}>{t.description}</td>
                <td className={`${td} font-semibold whitespace-nowrap ${t.amount > 0 ? "text-[#137a46]" : "text-navy"}`}>{signedPkr(t.amount)}</td>
                <td className={td}>
                  <Chip tone={t.status === "Completed" ? "green" : "blue"} icon={<CheckCircleIcon size={16} />}>{t.status}</Chip>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// Quick withdrawal: native radios carry the chosen amount into the Withdrawal Request flow (49), no client code needed.
export function RequestWithdrawal() {
  return (
    <Card icon={<PaymentsIcon size={26} />} title="Request Withdrawal">
      <form action="/advocate/payouts/withdraw" className="px-5 pt-2 pb-5 text-center">
        <p className="text-sm text-ink">Transfer your available balance to your bank account.</p>
        <p className="mt-3 font-heading text-[32px] leading-none font-extrabold text-navy">PKR 72,500</p>
        <p className="mt-1.5 text-[15px] text-ink">Available Balance</p>
        <fieldset className="mt-4 grid grid-cols-4 gap-2">
          <legend className="sr-only">Amount</legend>
          {[5, 10, 25, 50].map((k) => (
            <label key={k} className="cursor-pointer">
              <input type="radio" name="amount" value={k * 1000} className="peer sr-only" />
              <span className="block rounded-xl border border-line py-2 font-heading text-sm font-bold text-navy peer-checked:border-brand peer-checked:bg-mint peer-checked:text-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40">
                PKR {k}k
              </span>
            </label>
          ))}
        </fieldset>
        <button type="submit" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep">
          <SendIcon size={20} className="-rotate-[25deg]" /> Request Withdrawal
        </button>
        <p className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-[#f2f5f7] px-3 py-2.5 text-[13px] text-body">
          <InfoIcon size={18} className="shrink-0 text-muted" /> Withdrawal will be processed within 1–2 business days.
        </p>
      </form>
    </Card>
  );
}
