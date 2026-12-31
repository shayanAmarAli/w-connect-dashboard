import Link from "next/link";
import type { Withdrawal } from "@/lib/api/wallet";
import { formatDate, formatPkr } from "@/lib/format";
import {
  AccountBalanceIcon,
  AccountBalanceWalletIcon,
  BarChartIcon,
  CancelIcon,
  CheckCircleIcon,
  CreditCardIcon,
  ErrorIcon,
  HistoryIcon,
  HourglassTopIcon,
  LightbulbIcon,
  ScheduleIcon,
  SendIcon,
  VerifiedUserIcon,
} from "../icons";
import { signedPkr } from "./payouts-data";
import { Card, Chip, TipsCard, ViewAll } from "./ui";
import type { RowStatus } from "./wallet-view";

// Payout Methods (screen 48) parts from the wallet API, plus pieces the withdrawal flow and Earnings History share. The
// payout account itself (view, add, edit) is the client component in payout-account.tsx.

// Money statuses (design-variants C6), extended to the withdrawal lifecycle: requested awaits admin approval.
const STATUS: Record<RowStatus, { tone: "green" | "blue" | "amber" | "red"; label: string; icon: React.ReactNode }> = {
  completed: { tone: "green", label: "Completed", icon: <CheckCircleIcon size={16} /> },
  paid: { tone: "green", label: "Paid", icon: <CheckCircleIcon size={16} /> },
  requested: { tone: "amber", label: "Awaiting Approval", icon: <HourglassTopIcon size={16} /> },
  processing: { tone: "blue", label: "Processing", icon: <HourglassTopIcon size={16} /> },
  failed: { tone: "red", label: "Failed", icon: <ErrorIcon size={16} /> },
  cancelled: { tone: "red", label: "Rejected", icon: <CancelIcon size={16} /> },
};

export function MoneyStatusChip({ status }: { status: RowStatus }) {
  const s = STATUS[status] ?? STATUS.requested;
  return <Chip tone={s.tone} icon={s.icon}>{s.label}</Chip>;
}

const th = "px-3 py-2.5 text-left font-semibold whitespace-nowrap text-ink";
const td = "px-3 py-3 align-middle";

// Withdrawals only (design-variants B7); earnings and adjustments live in the full ledger, Earnings History (51).
export function WithdrawalHistory({ withdrawals }: { withdrawals: Withdrawal[] }) {
  return (
    <Card icon={<HistoryIcon size={26} />} title="Withdrawal History" action={<ViewAll href="/advocate/earnings/history" />}>
      {withdrawals.length === 0 ? (
        <p className="px-5 pt-2 pb-8 text-center text-sm text-muted">No withdrawals yet.</p>
      ) : (
        <div className="overflow-x-auto px-2 pb-2">
          <table className="w-full min-w-[560px] text-[14px]">
            <thead className="border-b border-line">
              <tr>
                {["Date", "Account", "Amount", "Status"].map((h) => <th key={h} className={th}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {withdrawals.map((w) => (
                <tr key={w.id} className="border-b border-line/70 last:border-0">
                  <td className={`${td} whitespace-nowrap`}>{formatDate(w.requestedAt)}</td>
                  <td className={`${td} whitespace-nowrap`}>{w.bankCode} {w.accountNoMasked}</td>
                  <td className={`${td} font-semibold whitespace-nowrap text-[#c62828]`}>{signedPkr(-w.amountPkr)}</td>
                  <td className={td}>
                    <MoneyStatusChip status={w.status} />
                    {w.failureReason && <p className="mt-1 text-[13px] text-[#c62828]">{w.failureReason}</p>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

export function WithdrawalSummary({ available, pending }: { available: number; pending: number }) {
  return (
    <Card icon={<BarChartIcon size={26} />} title="Withdrawal Summary">
      <div className="px-5 pt-2 pb-5">
        <div className="grid gap-3 text-center sm:grid-cols-2 sm:divide-x sm:divide-line">
          <p className="sm:pr-3">
            <span className="block font-heading text-2xl font-extrabold text-navy sm:text-[28px]">{formatPkr(available)}</span>
            <span className="text-sm text-ink">Available Balance</span>
          </p>
          <p className="sm:pl-3">
            <span className="flex items-center justify-center gap-1.5 font-heading text-xl font-extrabold text-navy">
              {formatPkr(pending)} <ScheduleIcon size={20} className="text-navy" />
            </span>
            <span className="text-sm text-ink">Pending Withdrawal</span>
          </p>
        </div>
        <Link href="/advocate/payouts/withdraw" className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep">
          <SendIcon size={20} className="-rotate-[25deg]" /> Request Withdrawal
        </Link>
      </div>
    </Card>
  );
}

// bKash is left out: it's a Bangladeshi wallet (website-dashboard-design README §5).
const SUPPORTED = [
  { label: "Bank Transfer", icon: <AccountBalanceIcon size={28} /> },
  { label: "JazzCash", icon: <AccountBalanceWalletIcon size={28} /> },
  { label: "Easypaisa", icon: <AccountBalanceWalletIcon size={28} /> },
  { label: "PayFast", icon: <CreditCardIcon size={28} /> },
];

export function SupportedMethods() {
  return (
    <Card icon={<VerifiedUserIcon size={26} />} title="Supported Methods">
      <ul className="grid grid-cols-2 gap-2.5 px-4 pb-4 sm:grid-cols-4">
        {SUPPORTED.map((s) => (
          <li key={s.label} className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-white px-2 py-3 text-center text-[13px] font-semibold text-navy">
            <span className="text-brand">{s.icon}</span>
            {s.label}
          </li>
        ))}
      </ul>
    </Card>
  );
}


export function QuickTips() {
  return (
    <TipsCard
      title="Quick Tips"
      icon={<LightbulbIcon size={26} />}
      tips={["Make sure your account is verified for faster withdrawals.", "Withdrawal processing takes 1–2 business days.", "Keep your bank details up to date."]}
    />
  );
}
