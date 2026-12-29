import Link from "next/link";
import {
  AccountBalanceIcon,
  AccountBalanceWalletIcon,
  AddIcon,
  BarChartIcon,
  CheckCircleIcon,
  CreditCardIcon,
  HistoryIcon,
  HourglassTopIcon,
  LightbulbIcon,
  MoreVertIcon,
  ScheduleIcon,
  SendIcon,
  VerifiedUserIcon,
} from "../icons";
import { AVAILABLE_BALANCE, type MoneyStatus, PAYOUT_METHODS, PENDING_WITHDRAWAL, type PayoutMethod, WITHDRAWALS, findMethod, pkr, signedPkr } from "./payouts-data";
import { Card, Chip, TipsCard, ViewAll } from "./ui";

// Payout Methods (screen 48) parts, plus pieces the withdrawal flow and Earnings History share.

export function MoneyStatusChip({ status }: { status: MoneyStatus }) {
  return status === "Completed" ? (
    <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Completed</Chip>
  ) : (
    <Chip tone="blue" icon={<HourglassTopIcon size={16} />}>Processing</Chip>
  );
}

// Generic bank / wallet glyph in place of provider logos (official logo files are needed before they can be shown).
export function MethodIcon({ method, size = 24, className = "" }: { method: PayoutMethod; size?: number; className?: string }) {
  return method.kind === "bank" ? <AccountBalanceIcon size={size} className={className} /> : <AccountBalanceWalletIcon size={size} className={className} />;
}

// shortcut: Add New Method and the row menus (edit, remove, set primary) have no backend (data-pending shows a notice);
// wire them to the payouts API.
export function PayoutMethodsCard() {
  return (
    <Card
      icon={<CreditCardIcon size={26} />}
      title="Your Payout Methods"
      action={
        <button type="button" data-pending="Adding payout methods" className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-line bg-white px-4 py-1.5 font-heading text-sm font-bold text-navy hover:border-brand">
          <AddIcon size={18} className="text-brand" /> Add New Method
        </button>
      }
    >
      <ul className="flex flex-col gap-2.5 px-3 pb-3">
        {PAYOUT_METHODS.map((m) => (
          <li key={m.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border p-3 ${m.primary ? "border-brand/60 bg-mint" : "border-line"}`}>
            <span className={`flex size-16 shrink-0 items-center justify-center rounded-full ${m.primary ? "bg-mint-strong" : "bg-[#f2f6f4]"} text-navy`}>
              <MethodIcon method={m} size={34} />
            </span>
            <div className="min-w-[180px] flex-1 text-[14px] leading-snug text-ink">
              <p className="flex flex-wrap items-center gap-2 font-heading text-[17px] font-bold text-navy">
                {m.name}
                {m.primary && <span className="rounded-md bg-[#cfe9da] px-2 py-0.5 text-xs font-semibold text-brand">Primary</span>}
              </p>
              {m.kind === "bank" && <p>{m.provider}</p>}
              {m.details.map((d) => <p key={d} className="break-all">{d}</p>)}
            </div>
            <span className="flex items-center gap-1">
              {m.verified ? <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Verified</Chip> : <Chip tone="blue" icon={<HourglassTopIcon size={16} />}>Pending Verification</Chip>}
              <button type="button" data-pending="More actions" aria-label={`More actions for ${m.name}`} className="rounded-full p-1.5 text-navy hover:bg-mint-strong">
                <MoreVertIcon size={22} />
              </button>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

const th = "px-3 py-2.5 text-left font-semibold whitespace-nowrap text-ink";
const td = "px-3 py-3 align-middle";

// Withdrawals only (design-variants B7); earnings and adjustments live in the full ledger, Earnings History (51).
export function WithdrawalHistory() {
  return (
    <Card icon={<HistoryIcon size={26} />} title="Transaction History" action={<ViewAll href="/advocate/earnings/history" />}>
      <div className="overflow-x-auto px-2 pb-2">
        <table className="w-full min-w-[560px] text-[14px]">
          <thead className="border-b border-line">
            <tr>
              {["Date", "Description", "Method", "Amount", "Status"].map((h) => <th key={h} className={th}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {WITHDRAWALS.map((w) => (
              <tr key={w.id} className="border-b border-line/70 last:border-0">
                <td className={`${td} whitespace-nowrap`}>{w.date}</td>
                <td className={td}>{w.description}</td>
                <td className={`${td} whitespace-nowrap`}>{w.method ? findMethod(w.method)?.provider : "—"}</td>
                <td className={`${td} font-semibold whitespace-nowrap text-[#c62828]`}>{signedPkr(w.amount)}</td>
                <td className={td}><MoneyStatusChip status={w.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function WithdrawalSummary() {
  return (
    <Card icon={<BarChartIcon size={26} />} title="Withdrawal Summary">
      <div className="px-5 pt-2 pb-5">
        <div className="grid gap-3 text-center sm:grid-cols-2 sm:divide-x sm:divide-line">
          <p className="sm:pr-3">
            <span className="block font-heading text-2xl font-extrabold text-navy sm:text-[28px]">{pkr(AVAILABLE_BALANCE)}</span>
            <span className="text-sm text-ink">Available Balance</span>
          </p>
          <p className="sm:pl-3">
            <span className="flex items-center justify-center gap-1.5 font-heading text-xl font-extrabold text-navy">
              {pkr(PENDING_WITHDRAWAL)} <ScheduleIcon size={20} className="text-navy" />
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
