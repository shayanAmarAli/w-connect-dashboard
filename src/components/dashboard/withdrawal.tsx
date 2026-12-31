"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { PayoutAccount, Withdrawal } from "@/lib/api/wallet";
import { formatDateTime } from "@/lib/format";
import {
  AccountBalanceIcon,
  AccountBalanceWalletIcon,
  ArrowBackIcon,
  ArrowForwardIcon,
  AttachFileIcon,
  CalendarMonthIcon,
  CheckCircleIcon,
  CheckIcon,
  CreditCardIcon,
  DescriptionIcon,
  DownloadIcon,
  FactCheckIcon,
  HomeIcon,
  InfoIcon,
  ScheduleIcon,
  SendIcon,
} from "../icons";
import { reach } from "../reach";
import { MoneyStatusChip } from "./payouts";
import { pkr } from "./payouts-data";
import { Card } from "./ui";
import { requestWithdrawal } from "./wallet-actions";

// Withdrawal flow: Request (49) → Confirm Details (no mockup, built in 49's style; design-variants B6) → Done (50). The
// server pages load the wallet; the amount travels in ?amount= (editable by anyone, so Confirm re-checks it and the
// backend checks it again). Confirm Withdrawal creates the request, which debits the balance at once; Done shows the
// created withdrawal (?id=). The mockup's note field is left out: the backend doesn't store one.

export type WalletLimits = { available: number; min: number; account: PayoutAccount | null };

const STEPS = ["Withdrawal Details", "Confirm Details", "Success"];

function Stepper({ step }: { step: 1 | 2 }) {
  return (
    <ol aria-label="Withdrawal steps" className="flex rounded-2xl border border-line bg-white px-2 pt-4 pb-3 shadow-soft">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const state = n < step ? "done" : n === step ? "current" : "todo";
        return (
          <li key={label} aria-current={state === "current" ? "step" : undefined} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && <span aria-hidden className={`absolute top-[18px] right-[calc(50%+24px)] w-[calc(100%-48px)] border-t-2 border-dotted ${n <= step ? "border-brand" : "border-[#b9c7bf]"}`} />}
            <span
              className={`flex size-9 items-center justify-center rounded-full font-heading text-base font-bold ${
                state === "todo" ? "border-2 border-[#9fb1a7] bg-white text-navy" : "bg-brand text-white"
              }`}
            >
              {state === "done" || n === 3 ? <CheckIcon size={20} /> : n}
            </span>
            <span className={`mt-1.5 text-[13px] leading-tight sm:text-[15px] ${state === "current" ? "font-semibold text-navy" : "text-ink"}`}>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function FlowLayout({ step, main, summary, children }: { step: 1 | 2; main: React.ReactNode; summary: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_420px]">
      <div className="flex min-w-0 flex-col gap-5">
        <Stepper step={step} />
        {main}
      </div>
      <div className="flex flex-col gap-5">
        {summary}
        {children}
      </div>
    </div>
  );
}

function Row({ label, children, strong }: { label: string; children: React.ReactNode; strong?: boolean }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-line py-3 last:border-0 ${strong ? "rounded-xl border-0 bg-mint px-3" : ""}`}>
      <dt className={strong ? "font-heading font-bold text-navy" : "text-ink"}>{label}</dt>
      <dd className={`flex items-center gap-2 text-right ${strong ? "font-heading text-lg font-extrabold text-navy" : "font-semibold text-navy"}`}>{children}</dd>
    </div>
  );
}

function AccountLabel({ account }: { account: PayoutAccount | null }) {
  if (!account) return <>—</>;
  return (
    <>
      <AccountBalanceIcon size={20} className="text-brand" /> {account.bankCode} {account.accountNoMasked}
    </>
  );
}

function Summary({ amount, account }: { amount?: number; account: PayoutAccount | null }) {
  return (
    <Card icon={<DescriptionIcon size={26} />} title="Withdrawal Summary">
      <dl className="px-5 pb-3 text-[15px]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line pb-3">
          <dt className="font-semibold text-ink">Amount</dt>
          <dd className="font-heading text-[28px] font-extrabold text-navy">{amount ? pkr(amount) : "—"}</dd>
        </div>
        <Row label="Payout Account"><AccountLabel account={account} /></Row>
        <Row label="Estimated Arrival"><CalendarMonthIcon size={20} className="text-brand" /> 1–2 Business Days</Row>
      </dl>
    </Card>
  );
}

/** Why an amount can't be withdrawn, or "" when it can. */
export function amountProblem(value: number, { available, min }: WalletLimits) {
  return !value ? "Enter the amount you want to withdraw." : value < min ? `The minimum withdrawal is ${pkr(min)}.` : value > available ? `You can withdraw up to ${pkr(available)}.` : "";
}

// ——— Step 1: Withdrawal Request (49) ———

const field = "rounded-xl border bg-white text-[15px] text-ink outline-none focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20";

// ?amount= comes from Earnings' quick-withdraw chips (5k/10k/25k/50k) or from Back on the confirm step.
export function WithdrawalForm({ limits, initialAmount, children }: { limits: WalletLimits; initialAmount: string; children: React.ReactNode }) {
  const router = useRouter();
  const [amount, setAmount] = useState(initialAmount);
  const [agreed, setAgreed] = useState(false);
  const [tried, setTried] = useState(false);
  const { available, min, account } = limits;

  const value = amount ? Number(amount) : 0;
  const amountError = amountProblem(value, limits);
  const termsError = agreed ? "" : "Please confirm the details and accept the withdrawal terms.";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (amountError || termsError || !account) return;
    router.push(`/advocate/payouts/withdraw/confirm?amount=${value}`);
  }

  const main = (
    <Card icon={<CreditCardIcon size={26} />} title="Withdrawal Details">
      <form noValidate onSubmit={submit} className="flex flex-col gap-5 px-5 pt-2 pb-5">
        <div className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-3 sm:divide-x sm:divide-line">
          <p className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-mint-strong text-brand"><AccountBalanceWalletIcon size={28} /></span>
            <span>
              <span className="block text-sm text-ink">Available Balance</span>
              <span className="font-heading text-xl font-extrabold text-navy">{pkr(available)}</span>
            </span>
          </p>
          <p className="sm:pl-4">
            <span className="flex items-center gap-1.5 text-sm text-ink">Minimum Amount <InfoIcon size={16} className="text-muted" /></span>
            <span className="font-heading text-lg font-bold text-navy">{pkr(min)}</span>
          </p>
          <p className="sm:pl-4">
            <span className="block text-sm text-ink">Processing Time</span>
            <span className="flex items-center gap-1.5 font-semibold text-navy"><ScheduleIcon size={18} className="text-brand" /> 1–2 Business Days</span>
          </p>
        </div>

        <div>
          <p className="font-heading text-[15px] font-bold text-navy">Payout Account</p>
          {account ? (
            <p className={`mt-1.5 flex items-center gap-3 border-line px-3.5 py-3 ${field}`}>
              <AccountBalanceIcon size={22} className="text-navy" />
              <span>{account.bankCode} {account.accountNoMasked} <span className="text-body">· {account.accountTitle}</span></span>
            </p>
          ) : (
            <p role="alert" className="mt-1.5 rounded-xl bg-[#fff4d9] px-3.5 py-3 text-[14px] text-ink">
              Add a bank account before withdrawing.{" "}
              <Link href="/advocate/payouts" className="font-semibold text-brand hover:underline">Add payout account</Link>
            </p>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="wd-amount" className="font-heading text-[15px] font-bold text-navy">Enter Withdrawal Amount <span className="text-[#c62828]">*</span></label>
            <span className="text-sm text-ink">Max: {pkr(available)}</span>
          </div>
          <div className={`mt-1.5 flex overflow-hidden ${field} ${tried && amountError ? "border-[#c62828]" : "border-line"}`}>
            <span className="flex items-center border-r border-line bg-[#f2f5f7] px-4 font-semibold text-body">PKR</span>
            <input
              id="wd-amount"
              inputMode="numeric"
              autoComplete="off"
              placeholder={`e.g. ${min}`}
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 9))}
              aria-invalid={tried && !!amountError}
              aria-describedby="wd-amount-help"
              className="w-full min-w-0 px-4 py-3 text-lg outline-none"
            />
          </div>
          <p id="wd-amount-help" className={`mt-1.5 text-[13px] ${tried && amountError ? "text-[#c62828]" : "text-body"}`}>
            {tried && amountError ? amountError : available >= min ? `Between ${pkr(min)} and ${pkr(available)}, in whole rupees.` : `Your balance is below the ${pkr(min)} minimum.`}
          </p>
        </div>

        <div>
          {/* shortcut: there is no withdrawal-terms page yet; link the words once the website publishes one. */}
          <label className="flex items-start gap-3 text-[14px] text-ink">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              aria-invalid={tried && !!termsError}
              aria-describedby={tried && termsError ? "wd-terms-error" : undefined}
              className="mt-0.5 size-5 shrink-0 accent-brand"
            />
            <span>I confirm that the information is correct and I agree to the <span className="font-semibold text-brand">withdrawal terms</span>.</span>
          </label>
          {tried && termsError && <p id="wd-terms-error" className="mt-1.5 pl-8 text-[13px] text-[#c62828]">{termsError}</p>}
        </div>

        <button type="submit" disabled={!account} className="inline-flex items-center justify-center gap-2 self-end rounded-xl bg-brand px-8 py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep disabled:opacity-50 max-sm:w-full">
          <SendIcon size={20} className="-rotate-[25deg]" /> Continue to Confirm <ArrowForwardIcon size={20} />
        </button>
      </form>
    </Card>
  );

  // The summary follows the form as you type; an amount outside the limits still shows, the error explains it.
  return <FlowLayout step={1} main={main} summary={<Summary amount={value || undefined} account={account} />}>{children}</FlowLayout>;
}

// ——— Step 2: Confirm Details (no mockup) ———

export function WithdrawalConfirm({ limits, amount, children }: { limits: WalletLimits; amount: number; children: React.ReactNode }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const { account } = limits;

  // The query can be edited by hand: anything that wouldn't pass step 1 goes back there instead of being confirmed.
  if (amountProblem(amount, limits) || !account) {
    const main = (
      <Card icon={<FactCheckIcon size={26} />} title="Confirm Details">
        <div className="px-5 pt-2 pb-6">
          <p className="text-[15px] text-ink">These withdrawal details are incomplete or outside the limits, so they can&apos;t be confirmed.</p>
          <Link href="/advocate/payouts/withdraw" className="mt-4 inline-flex items-center gap-2 rounded-xl border-[1.5px] border-brand px-5 py-2.5 font-heading text-sm font-bold text-brand hover:bg-mint">
            <ArrowBackIcon size={18} /> Back to Withdrawal Details
          </Link>
        </div>
      </Card>
    );
    return <FlowLayout step={2} main={main} summary={<Summary account={account} />}>{children}</FlowLayout>;
  }

  // On success the action redirects to Done; it only returns on failure.
  const confirm = () =>
    start(async () => {
      setError(null);
      // The request may have gone through before the connection dropped, and a retry would withdraw twice.
      const result = await reach(requestWithdrawal(amount), "We couldn't confirm your request. Check your withdrawal history on Payouts before trying again.");
      if (result) setError(result.error);
    });

  const main = (
    <Card icon={<FactCheckIcon size={26} />} title="Confirm Details">
      <div className="px-5 pt-1 pb-5">
        <p className="text-[15px] text-ink">Please check your withdrawal before you confirm it. The amount leaves your available balance as soon as you confirm.</p>
        <dl className="mt-3 text-[15px]">
          <Row label="Payout Account"><AccountLabel account={account} /></Row>
          <Row label="Account Title">{account.accountTitle}</Row>
          <Row label="Amount">{pkr(amount)}</Row>
          <Row label="Processing Fee">PKR 0</Row>
          <Row label="Net Amount" strong>{pkr(amount)}</Row>
          <Row label="Estimated Arrival">
            <span><CalendarMonthIcon size={20} className="mr-1.5 inline text-brand" />1–2 Business Days</span>
          </Row>
        </dl>
        {error && <p role="alert" className="mt-3 rounded-xl bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#c62828]">{error}</p>}
        <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link href={`/advocate/payouts/withdraw?amount=${amount}`} className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-brand px-6 py-3 font-heading text-[15px] font-bold text-brand hover:bg-mint">
            <ArrowBackIcon size={20} /> Back
          </Link>
          <button type="button" onClick={confirm} disabled={pending} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-8 py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep disabled:opacity-60">
            <CheckCircleIcon size={20} /> {pending ? "Submitting…" : "Confirm Withdrawal"} <ArrowForwardIcon size={20} />
          </button>
        </div>
      </div>
    </Card>
  );
  return <FlowLayout step={2} main={main} summary={<Summary amount={amount} account={account} />}>{children}</FlowLayout>;
}

// ——— Step 3: Withdrawal Confirmation (50) ———

// Static confetti pieces around the check: [left %, top %, rotation, colour, shape].
const CONFETTI: [number, number, number, string, "bar" | "dot"][] = [
  [8, 22, 35, "#e2bd2a", "bar"], [14, 48, -20, "#2563c9", "bar"], [20, 12, 50, "#137a46", "bar"], [24, 36, 0, "#7c5ce0", "dot"],
  [30, 58, 25, "#137a46", "dot"], [33, 18, 0, "#d93636", "dot"], [66, 16, 0, "#7c5ce0", "dot"], [70, 52, -30, "#7c5ce0", "bar"],
  [76, 10, -40, "#137a46", "bar"], [80, 40, 0, "#2563c9", "dot"], [86, 24, 30, "#e2bd2a", "bar"], [90, 54, -15, "#137a46", "bar"],
];

export function WithdrawalDone({ withdrawal: w, children }: { withdrawal: Withdrawal; children: React.ReactNode }) {
  return (
    <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_420px]">
      <section className="flex min-w-0 flex-col items-center rounded-2xl border border-line bg-white px-5 pt-6 pb-7 text-center shadow-soft">
        <div className="relative w-full max-w-[420px]">
          {CONFETTI.map(([l, t, r, c, shape], i) => (
            <span
              key={i}
              aria-hidden
              className={`absolute ${shape === "bar" ? "h-2 w-4 rounded-sm" : "size-2 rounded-full"}`}
              style={{ left: `${l}%`, top: `${t}%`, transform: `rotate(${r}deg)`, backgroundColor: c }}
            />
          ))}
          <span className="relative mx-auto flex size-[132px] items-center justify-center rounded-full bg-mint">
            <span className="flex size-[104px] items-center justify-center rounded-full bg-[#14894a] text-white shadow-card">
              <CheckIcon size={64} />
            </span>
          </span>
        </div>
        <h2 className="mt-4 font-heading text-[30px] leading-tight font-extrabold text-navy sm:text-[36px]">Request Submitted!</h2>
        <p className="mt-1 text-[15px] text-ink sm:text-base">Your withdrawal request has been submitted.</p>
        <p className="mt-2"><MoneyStatusChip status={w.status} /></p>

        <div className="mt-6 grid w-full gap-4 rounded-2xl bg-mint p-4 text-left sm:grid-cols-2 sm:divide-x sm:divide-mint-strong">
          <p className="flex items-start gap-3">
            <DescriptionIcon size={28} className="shrink-0 text-brand" />
            <span>
              <span className="block text-sm text-ink">Request Reference</span>
              <span className="font-heading text-xl font-extrabold break-all text-navy">#{w.id.slice(0, 8).toUpperCase()}</span>
            </span>
          </p>
          <p className="flex items-start gap-3 sm:pl-4">
            <CalendarMonthIcon size={28} className="shrink-0 text-brand" />
            <span>
              <span className="block text-sm text-ink">Request Date &amp; Time</span>
              <span className="text-[15px] text-navy">{formatDateTime(w.requestedAt)} (PKT)</span>
            </span>
          </p>
        </div>
        <div className="mt-4 grid w-full gap-4 rounded-2xl bg-mint p-4 text-left sm:grid-cols-2 sm:divide-x sm:divide-mint-strong">
          <p className="flex items-start gap-3">
            <ScheduleIcon size={28} className="shrink-0 text-brand" />
            <span>
              <span className="block font-heading font-bold text-navy">Estimated Arrival</span>
              <span className="block font-heading text-xl font-extrabold text-navy">1–2 Business Days</span>
            </span>
          </p>
          <p className="flex items-center gap-3 text-[14px] text-ink sm:pl-4">
            <CheckCircleIcon size={30} className="shrink-0 text-[#14894a]" />
            You will receive a notification once your withdrawal is completed.
          </p>
        </div>
        <Link href="/advocate" className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-8 py-3.5 font-heading text-base font-bold text-white hover:bg-brand-deep">
          <HomeIcon size={22} /> Go to Dashboard <ArrowForwardIcon size={20} />
        </Link>
      </section>

      <div className="flex flex-col gap-5">
        <Card
          icon={<DescriptionIcon size={26} />}
          title="Withdrawal Receipt"
          action={
            // shortcut: no receipt PDF yet (data-pending shows a notice); generate it server-side from the stored request.
            <button type="button" data-pending="Receipt downloads" className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold text-brand hover:bg-mint">
              Download Receipt <DownloadIcon size={18} />
            </button>
          }
        >
          <dl className="px-5 pb-4 text-[15px]">
            <Row label="Amount Requested">{pkr(w.amountPkr)}</Row>
            <Row label="Payout Account"><AccountLabel account={w} /></Row>
            <Row label="Processing Fee">PKR 0</Row>
            <Row label="Net Amount" strong>{pkr(w.amountPkr)}</Row>
          </dl>
        </Card>
        {children}
        <section className="rounded-2xl border border-line bg-white p-4 shadow-soft">
          <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-navy">
            <AttachFileIcon size={22} className="text-brand" /> Quick Links
          </h2>
          <ul className="mt-3 grid divide-y divide-line text-[13px] leading-tight text-ink sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:text-center">
            {[
              { label: "View Appointments", href: "/advocate/appointments", icon: <CalendarMonthIcon size={24} /> },
              { label: "Check Earnings", href: "/advocate/earnings", icon: <AccountBalanceWalletIcon size={24} /> },
              { label: "Manage Documents", href: "/advocate/documents", icon: <DescriptionIcon size={24} /> },
            ].map((q) => (
              <li key={q.label} className="px-1">
                <Link href={q.href} className="flex items-center gap-2.5 rounded-xl px-1 py-2 hover:bg-mint sm:flex-col sm:gap-1.5">
                  <span className="text-brand">{q.icon}</span>
                  {q.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
