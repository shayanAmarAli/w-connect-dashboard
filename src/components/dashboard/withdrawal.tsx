"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  AccountBalanceWalletIcon,
  ArrowBackIcon,
  ArrowForwardIcon,
  AttachFileIcon,
  CalendarMonthIcon,
  ChatIcon,
  CheckCircleIcon,
  CheckIcon,
  CreditCardIcon,
  DescriptionIcon,
  DownloadIcon,
  ExpandMoreIcon,
  FactCheckIcon,
  HomeIcon,
  InfoIcon,
  ScheduleIcon,
  SendIcon,
} from "../icons";
import { AVAILABLE_BALANCE, ESTIMATED_ARRIVAL, MIN_WITHDRAWAL, NOTE_MAX, PAYOUT_METHODS, type PayoutMethod, findMethod, parseWithdrawal, pkr, withdrawalQuery } from "./payouts-data";
import { MethodIcon } from "./payouts";
import { Card } from "./ui";

// Withdrawal flow: Request (49) → Confirm Details (no mockup, built in 49's style; design-variants B6) → Done (50).
// Each step carries its values in the query string. The query only exists at request time, so every step reads it in a
// client component inside <Suspense>; the fallback renders the step with its defaults.
// shortcut: nothing is sent to a backend; submit the request from Confirm Withdrawal once the payouts API exists, and
// show Done only after it succeeds.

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

function MethodLabel({ method }: { method?: PayoutMethod }) {
  if (!method) return <>—</>;
  return (
    <>
      <MethodIcon method={method} size={20} className="text-brand" /> {method.short}
    </>
  );
}

function Summary({ amount, method }: { amount?: number; method?: PayoutMethod }) {
  return (
    <Card icon={<DescriptionIcon size={26} />} title="Withdrawal Summary">
      <dl className="px-5 pb-3 text-[15px]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b border-line pb-3">
          <dt className="font-semibold text-ink">Amount</dt>
          <dd className="font-heading text-[28px] font-extrabold text-navy">{amount ? pkr(amount) : "—"}</dd>
        </div>
        <Row label="Payout Method"><MethodLabel method={method} /></Row>
        <Row label="Estimated Arrival"><CalendarMonthIcon size={20} className="text-brand" /> {ESTIMATED_ARRIVAL}</Row>
      </dl>
    </Card>
  );
}

// ——— Step 1: Withdrawal Request (49) ———

type Initial = { amount: string; method: string; note: string };
const DEFAULT_METHOD = PAYOUT_METHODS.find((m) => m.primary)?.id ?? "hbl";

export function WithdrawalForm({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Form initial={{ amount: "", method: DEFAULT_METHOD, note: "" }}>{children}</Form>}>
      <FormFromQuery>{children}</FormFromQuery>
    </Suspense>
  );
}

// ?amount= comes from Earnings' quick-withdraw chips (5k/10k/25k/50k) or from Back on the confirm step.
function FormFromQuery({ children }: { children: React.ReactNode }) {
  const v = parseWithdrawal(useSearchParams());
  return <Form initial={{ amount: v.rawAmount, method: v.method?.id ?? DEFAULT_METHOD, note: v.note }}>{children}</Form>;
}

const field = "rounded-xl border bg-white text-[15px] text-ink outline-none focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20";

function Form({ initial, children }: { initial: Initial; children: React.ReactNode }) {
  const router = useRouter();
  const [methodId, setMethodId] = useState(initial.method);
  const [amount, setAmount] = useState(initial.amount);
  const [note, setNote] = useState(initial.note);
  const [agreed, setAgreed] = useState(false);
  const [tried, setTried] = useState(false);

  const method = findMethod(methodId);
  const value = amount ? Number(amount) : 0;
  const amountError = !amount
    ? "Enter the amount you want to withdraw."
    : value < MIN_WITHDRAWAL
      ? `The minimum withdrawal is ${pkr(MIN_WITHDRAWAL)}.`
      : value > AVAILABLE_BALANCE
        ? `You can withdraw up to ${pkr(AVAILABLE_BALANCE)}.`
        : "";
  const termsError = agreed ? "" : "Please confirm the details and accept the withdrawal terms.";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (amountError || termsError || !method?.verified) return;
    router.push(`/advocate/payouts/withdraw/confirm?${withdrawalQuery({ amount: value, method: methodId, note: note.trim() })}`);
  }

  const main = (
    <Card icon={<CreditCardIcon size={26} />} title="Withdrawal Details">
      <form noValidate onSubmit={submit} className="flex flex-col gap-5 px-5 pt-2 pb-5">
        <div className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-3 sm:divide-x sm:divide-line">
          <p className="flex items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-mint-strong text-brand"><AccountBalanceWalletIcon size={28} /></span>
            <span>
              <span className="block text-sm text-ink">Available Balance</span>
              <span className="font-heading text-xl font-extrabold text-navy">{pkr(AVAILABLE_BALANCE)}</span>
            </span>
          </p>
          <p className="sm:pl-4">
            <span className="flex items-center gap-1.5 text-sm text-ink">Minimum Amount <InfoIcon size={16} className="text-muted" /></span>
            <span className="font-heading text-lg font-bold text-navy">{pkr(MIN_WITHDRAWAL)}</span>
          </p>
          <p className="sm:pl-4">
            <span className="block text-sm text-ink">Processing Time</span>
            <span className="flex items-center gap-1.5 font-semibold text-navy"><ScheduleIcon size={18} className="text-brand" /> 1–2 Business Days</span>
          </p>
        </div>

        <div>
          <label htmlFor="wd-method" className="font-heading text-[15px] font-bold text-navy">Select Payout Method <span className="text-[#c62828]">*</span></label>
          <div className={`relative mt-1.5 flex items-center border-line ${field}`}>
            {method && <MethodIcon method={method} size={22} className="pointer-events-none absolute left-3.5 text-navy" />}
            <select id="wd-method" value={methodId} onChange={(e) => setMethodId(e.target.value)} className="w-full appearance-none rounded-xl bg-transparent py-3 pr-10 pl-11 outline-none">
              {PAYOUT_METHODS.map((m) => (
                <option key={m.id} value={m.id} disabled={!m.verified}>
                  {m.kind === "bank" ? `${m.provider} – ${m.short.split(" ").pop()}` : m.short}
                  {m.primary ? " (Primary)" : m.verified ? "" : " (pending verification)"}
                </option>
              ))}
            </select>
            <ExpandMoreIcon size={22} className="pointer-events-none absolute right-3 text-navy" />
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label htmlFor="wd-amount" className="font-heading text-[15px] font-bold text-navy">Enter Withdrawal Amount <span className="text-[#c62828]">*</span></label>
            <span className="text-sm text-ink">Max: {pkr(AVAILABLE_BALANCE)}</span>
          </div>
          <div className={`mt-1.5 flex overflow-hidden ${field} ${tried && amountError ? "border-[#c62828]" : "border-line"}`}>
            <span className="flex items-center border-r border-line bg-[#f2f5f7] px-4 font-semibold text-body">PKR</span>
            <input
              id="wd-amount"
              inputMode="numeric"
              autoComplete="off"
              placeholder="e.g. 25000"
              value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, "").slice(0, 9))}
              aria-invalid={tried && !!amountError}
              aria-describedby="wd-amount-help"
              className="w-full min-w-0 px-4 py-3 text-lg outline-none"
            />
          </div>
          <p id="wd-amount-help" className={`mt-1.5 text-[13px] ${tried && amountError ? "text-[#c62828]" : "text-body"}`}>
            {tried && amountError ? amountError : `Between ${pkr(MIN_WITHDRAWAL)} and ${pkr(AVAILABLE_BALANCE)}, in whole rupees.`}
          </p>
        </div>

        <div>
          <label htmlFor="wd-note" className="font-heading text-[15px] font-bold text-navy">Add a Note (Optional)</label>
          <div className={`mt-1.5 flex border-line ${field}`}>
            <span className="flex items-start border-r border-line px-3 pt-3 text-brand"><ChatIcon size={22} /></span>
            <textarea
              id="wd-note"
              rows={2}
              maxLength={NOTE_MAX}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any note for the team (optional)..."
              aria-describedby="wd-note-count"
              className="min-w-0 flex-1 resize-y rounded-r-xl px-3 py-3 outline-none placeholder:text-muted"
            />
          </div>
          <p id="wd-note-count" className="mt-1 text-right text-[13px] text-body">{note.length}/{NOTE_MAX}</p>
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

        <button type="submit" className="inline-flex items-center justify-center gap-2 self-end rounded-xl bg-brand px-8 py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep max-sm:w-full">
          <SendIcon size={20} className="-rotate-[25deg]" /> Continue to Confirm <ArrowForwardIcon size={20} />
        </button>
      </form>
    </Card>
  );

  // The summary follows the form as you type; an amount outside the limits still shows, the error explains it.
  return <FlowLayout step={1} main={main} summary={<Summary amount={value || undefined} method={method} />}>{children}</FlowLayout>;
}

// ——— Step 2: Confirm Details (no mockup) ———

export function WithdrawalConfirm({ children }: { children: React.ReactNode }) {
  const loading = (
    <Card icon={<FactCheckIcon size={26} />} title="Confirm Details">
      <p className="px-5 pt-2 pb-6 text-sm text-body">Loading your withdrawal details…</p>
    </Card>
  );
  return (
    <Suspense fallback={<FlowLayout step={2} main={loading} summary={<Summary />}>{children}</FlowLayout>}>
      <Confirm>{children}</Confirm>
    </Suspense>
  );
}

function Confirm({ children }: { children: React.ReactNode }) {
  const { amount, method, note } = parseWithdrawal(useSearchParams());

  // The query can be edited by hand: anything that wouldn't pass step 1 goes back there instead of being confirmed.
  if (!amount || !method) {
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
    return <FlowLayout step={2} main={main} summary={<Summary />}>{children}</FlowLayout>;
  }

  const back = `/advocate/payouts/withdraw?${withdrawalQuery({ amount, method: method.id, note })}`;
  const done = `/advocate/payouts/withdraw/done?${withdrawalQuery({ amount, method: method.id })}`;
  const main = (
    <Card icon={<FactCheckIcon size={26} />} title="Confirm Details">
      <div className="px-5 pt-1 pb-5">
        <p className="text-[15px] text-ink">Please check your withdrawal before you confirm it.</p>
        <dl className="mt-3 text-[15px]">
          <Row label="Payout Method"><MethodLabel method={method} /></Row>
          <Row label="Amount">{pkr(amount)}</Row>
          <Row label="Processing Fee">PKR 0</Row>
          <Row label="Net Amount" strong>{pkr(amount)}</Row>
          <Row label="Estimated Arrival">
            <span><CalendarMonthIcon size={20} className="mr-1.5 inline text-brand" />{ESTIMATED_ARRIVAL} <span className="font-normal text-body">(1–2 Business Days)</span></span>
          </Row>
          <div className="py-3">
            <dt className="text-ink">Note</dt>
            <dd className="mt-1 rounded-xl bg-[#f7faf8] px-3 py-2.5 break-words whitespace-pre-line text-navy">{note || "No note added."}</dd>
          </div>
        </dl>
        <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link href={back} className="inline-flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-brand px-6 py-3 font-heading text-[15px] font-bold text-brand hover:bg-mint">
            <ArrowBackIcon size={20} /> Back
          </Link>
          <Link href={done} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-8 py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep">
            <CheckCircleIcon size={20} /> Confirm Withdrawal <ArrowForwardIcon size={20} />
          </Link>
        </div>
      </div>
    </Card>
  );
  return <FlowLayout step={2} main={main} summary={<Summary amount={amount} method={method} />}>{children}</FlowLayout>;
}

// ——— Step 3: Withdrawal Confirmation (50) ———
// Sample flow only: nothing was submitted, so the reference and request time are the mockup's fixed values and the amount
// and method come from the query (mockup values when missing). Replace with the API's response once submission exists.

const DONE_DEFAULT = { amount: 50_000, method: findMethod(DEFAULT_METHOD) };

export function WithdrawalDone({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<Done {...DONE_DEFAULT}>{children}</Done>}>
      <DoneFromQuery>{children}</DoneFromQuery>
    </Suspense>
  );
}

function DoneFromQuery({ children }: { children: React.ReactNode }) {
  const v = parseWithdrawal(useSearchParams());
  return <Done amount={v.amount ?? DONE_DEFAULT.amount} method={v.method ?? DONE_DEFAULT.method}>{children}</Done>;
}

// Static confetti pieces around the check: [left %, top %, rotation, colour, shape].
const CONFETTI: [number, number, number, string, "bar" | "dot"][] = [
  [8, 22, 35, "#e2bd2a", "bar"], [14, 48, -20, "#2563c9", "bar"], [20, 12, 50, "#137a46", "bar"], [24, 36, 0, "#7c5ce0", "dot"],
  [30, 58, 25, "#137a46", "dot"], [33, 18, 0, "#d93636", "dot"], [66, 16, 0, "#7c5ce0", "dot"], [70, 52, -30, "#7c5ce0", "bar"],
  [76, 10, -40, "#137a46", "bar"], [80, 40, 0, "#2563c9", "dot"], [86, 24, 30, "#e2bd2a", "bar"], [90, 54, -15, "#137a46", "bar"],
];

function Done({ amount, method, children }: { amount: number; method?: PayoutMethod; children: React.ReactNode }) {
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
        <p className="mt-1 text-[15px] text-ink sm:text-base">Your withdrawal request has been submitted and is now processing.</p>

        <div className="mt-6 grid w-full gap-4 rounded-2xl bg-mint p-4 text-left sm:grid-cols-2 sm:divide-x sm:divide-mint-strong">
          <p className="flex items-start gap-3">
            <DescriptionIcon size={28} className="shrink-0 text-brand" />
            <span>
              <span className="block text-sm text-ink">Request Reference</span>
              <span className="font-heading text-xl font-extrabold text-navy">#WD-2025-1247</span>
            </span>
          </p>
          <p className="flex items-start gap-3 sm:pl-4">
            <CalendarMonthIcon size={28} className="shrink-0 text-brand" />
            <span>
              <span className="block text-sm text-ink">Request Date &amp; Time</span>
              <span className="text-[15px] text-navy">Dec 15, 2025 • 03:45 PM (PKT)</span>
            </span>
          </p>
        </div>
        <div className="mt-4 grid w-full gap-4 rounded-2xl bg-mint p-4 text-left sm:grid-cols-2 sm:divide-x sm:divide-mint-strong">
          <p className="flex items-start gap-3">
            <ScheduleIcon size={28} className="shrink-0 text-brand" />
            <span>
              <span className="block font-heading font-bold text-navy">Estimated Arrival</span>
              <span className="block font-heading text-xl font-extrabold text-navy">{ESTIMATED_ARRIVAL}</span>
              <span className="text-sm text-body">(1–2 Business Days)</span>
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
            <Row label="Amount Requested">{pkr(amount)}</Row>
            <Row label="Payout Method"><MethodLabel method={method} /></Row>
            <Row label="Processing Fee">PKR 0</Row>
            <Row label="Net Amount" strong>{pkr(amount)}</Row>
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
