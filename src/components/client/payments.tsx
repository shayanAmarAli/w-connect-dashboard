"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  AccountBalanceIcon,
  AccountBalanceWalletIcon,
  ArrowBackIcon,
  ArrowForwardIcon,
  BalanceIcon,
  BarChartIcon,
  CalendarMonthIcon,
  CheckCircleIcon,
  CreditCardIcon,
  DescriptionIcon,
  DownloadIcon,
  InfoIcon,
  ListAltIcon,
  MailIcon,
  PaymentsIcon,
  PersonIcon,
  PrintIcon,
  ScheduleIcon,
  ShieldIcon,
  VerifiedUserIcon,
  VideocamIcon,
  WorkIcon,
} from "../icons";
import { dateParts } from "../dashboard/appointments-data";
import { Avatar, Card, Chip } from "../dashboard/ui";
import { CLIENT_APPOINTMENTS, PAYMENTS, type Payment, type PaymentMethod, findAdvocate, formatPKR } from "./client-data";

// Payment History (screen 23) and Payment Details & Receipt (24). Client-side for the tabs and the print button.
// Provider logos (JazzCash, Easypaisa) are not drawn: official logo files are needed, so each method shows a generic
// icon and its name. bKash and the other non-Pakistani or unlisted wallets in the mockup are left out.

const METHOD_ICON: Record<PaymentMethod, (size: number) => React.ReactNode> = {
  JazzCash: (s) => <AccountBalanceWalletIcon size={s} />,
  Easypaisa: (s) => <AccountBalanceWalletIcon size={s} />,
  "Bank Transfer": (s) => <AccountBalanceIcon size={s} />,
  "Debit Card": (s) => <CreditCardIcon size={s} />,
};

function Method({ method }: { method: PaymentMethod }) {
  return (
    <span className="inline-flex items-center gap-2 font-semibold whitespace-nowrap text-navy">
      <span className="text-brand">{METHOD_ICON[method](22)}</span>
      {method}
    </span>
  );
}

// Money status per design-variants C6: "Completed" in green ("Success" / "Successful" aren't used).
function PaymentStatus() {
  return <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Completed</Chip>;
}

const datePart = (at: string) => at.split(" · ")[0];
const timePart = (at: string) => at.split(" · ")[1] ?? "";

// The mockup's "Other" tab is dropped: no sample payment falls outside these two kinds.
const TABS = [
  { key: "all", label: "All Transactions", icon: <ListAltIcon size={20} />, match: () => true },
  { key: "consultations", label: "Consultations", icon: <VideocamIcon size={20} />, match: (p: Payment) => p.kind === "Consultation" },
  { key: "services", label: "Legal Services", icon: <DescriptionIcon size={20} />, match: (p: Payment) => p.kind === "Legal Service" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const th = "px-3 py-3 text-left font-semibold whitespace-nowrap text-navy";
const td = "px-3 py-3 align-middle";

export function PaymentHistory() {
  const [tab, setTab] = useState<TabKey>("all");
  const current = TABS.find((t) => t.key === tab) ?? TABS[0];
  const rows = PAYMENTS.filter(current.match);

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div role="group" aria-label="Filter payments" className="flex flex-wrap gap-2 border-b border-line p-3">
        {TABS.map((t) => {
          const active = t.key === tab;
          return (
            <button
              key={t.key}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${active ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand [&_svg]:text-brand"}`}
            >
              {t.icon}
              {t.label} ({PAYMENTS.filter(t.match).length})
            </button>
          );
        })}
      </div>
      <div className="overflow-x-auto px-2">
        <table className="w-full min-w-[820px] text-[14px]">
          <thead className="border-b border-line bg-[#f4faf6]">
            <tr>
              {["Date & Time", "Description", "Amount", "Payment Method", "Status", "Receipt"].map((h) => <th key={h} className={th}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-line/70 last:border-0">
                <td className={td}>
                  <span className="flex items-center gap-2.5 whitespace-nowrap text-ink">
                    <CalendarMonthIcon size={22} className="shrink-0 text-brand" />
                    <span>{datePart(p.at)}<br />{timePart(p.at)}</span>
                  </span>
                </td>
                <td className={td}>
                  <span className="flex items-center gap-3">
                    <span className="shrink-0 text-brand">{p.kind === "Consultation" ? <VideocamIcon size={22} /> : <DescriptionIcon size={22} />}</span>
                    <span className="min-w-0">
                      <Link href={`/client/payments/${p.id}`} className="block font-semibold text-navy hover:text-brand hover:underline">{p.title}</Link>
                      <span className="text-[13px] text-body">{p.detail}</span>
                    </span>
                  </span>
                </td>
                <td className={`${td} font-heading font-bold whitespace-nowrap text-[#137a46]`}>{formatPKR(p.amount)}</td>
                <td className={td}><Method method={p.method} /></td>
                <td className={td}><PaymentStatus /></td>
                <td className={td}>
                  {/* shortcut: receipt files need a backend (data-pending); generate and download them with the payments API. */}
                  <button type="button" aria-label={`Download receipt for ${p.title}, ${datePart(p.at)}`} data-pending="Receipt downloads" className="flex size-9 items-center justify-center rounded-full border border-line text-brand hover:border-brand hover:bg-mint">
                    <DownloadIcon size={20} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* All sample payments fit one page. */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
        <p className="text-sm text-ink">Showing 1–{rows.length} of {rows.length} transactions</p>
        <nav aria-label="Payment pages" className="flex items-center gap-2">
          <span aria-current="page" className="flex size-9 items-center justify-center rounded-full bg-brand font-heading text-sm font-bold text-white">1</span>
          <button type="button" aria-label="Previous page" disabled className="flex size-9 items-center justify-center rounded-full border border-line text-ink disabled:opacity-40"><ArrowBackIcon size={18} /></button>
          <button type="button" aria-label="Next page" disabled className="flex size-9 items-center justify-center rounded-full border border-line text-ink disabled:opacity-40"><ArrowForwardIcon size={18} /></button>
        </nav>
      </div>
    </section>
  );
}

export function PaymentSummary() {
  const total = PAYMENTS.reduce((s, p) => s + p.amount, 0);
  const successful = PAYMENTS.filter((p) => p.status === "Completed").length;
  const stats = [
    { icon: <CalendarMonthIcon size={24} />, value: PAYMENTS.length, label: "Total Trans." },
    { icon: <CheckCircleIcon size={24} />, value: successful, label: "Successful" },
    // shortcut: there are no refunds in the sample data; read them from the payments API.
    { icon: <CreditCardIcon size={24} />, value: formatPKR(0), label: "Refunded" },
  ];
  return (
    <Card icon={<BarChartIcon size={26} />} title="Payment Summary">
      <div className="px-5 pt-2 pb-5">
        <p className="text-center">
          <span className="block font-heading text-[32px] leading-tight font-extrabold text-navy">{formatPKR(total)}</span>
          <span className="text-[15px] text-ink">Total Spent</span>
        </p>
        <ul className="mt-4 grid grid-cols-3 divide-x divide-line border-t border-line pt-4 text-center">
          {stats.map((s) => (
            <li key={s.label} className="px-1">
              <span className="flex justify-center text-brand">{s.icon}</span>
              <span className="mt-1 block font-heading text-lg font-extrabold text-navy">{s.value}</span>
              <span className="text-[13px] text-ink">{s.label}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 flex items-center gap-3 rounded-xl bg-[#eef7f1] px-4 py-3 text-sm text-ink">
          <VerifiedUserIcon size={28} className="shrink-0 text-brand" /> Your payments are secure and encrypted.
        </p>
      </div>
    </Card>
  );
}

// ——— Payment Details & Receipt (24) ———

const appointmentFor = (p: Payment) => (p.advocateId ? CLIENT_APPOINTMENTS.find((a) => a.advocateId === p.advocateId) : undefined);

export function PaymentDetails({ p }: { p: Payment }) {
  const advocate = p.advocateId ? findAdvocate(p.advocateId) : undefined;
  const apt = appointmentFor(p);
  const row = "grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 border-b border-line py-3 last:border-0 sm:grid-cols-[auto_170px_1fr]";
  const label = "text-[15px] text-ink";
  const value = "col-span-2 text-[15px] text-navy sm:col-span-1";

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div className="m-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-linear-to-r from-[#e8f5ed] to-[#f4faf6] p-4">
        <div className="flex items-center gap-3">
          <CheckCircleIcon size={44} className="shrink-0 text-brand" />
          <div>
            <p className="font-heading text-xl font-bold text-brand">Payment Successful</p>
            <p className="text-sm text-ink">Your payment has been processed successfully.</p>
          </div>
        </div>
        <p className="rounded-xl bg-white/80 px-4 py-2 text-center">
          <span className="block text-[13px] text-ink">Transaction ID</span>
          <span className="font-heading text-sm font-bold break-all text-navy">#{p.id}</span>
        </p>
      </div>

      <div className="px-5 pb-2">
        <h2 className="flex items-center gap-3 font-heading text-lg font-bold text-navy"><InfoIcon size={24} className="text-brand" /> Transaction Information</h2>
        <dl className="mt-1">
          <div className={row}>
            <CalendarMonthIcon size={22} className="text-brand" />
            <dt className={label}>Date &amp; Time</dt>
            <dd className={value}>{p.at.replace(" · ", " • ")}</dd>
          </div>
          <div className={row}>
            <CreditCardIcon size={22} className="text-brand" />
            <dt className={label}>Description</dt>
            <dd className={value}>{p.title}</dd>
          </div>
          <div className={row}>
            <PaymentsIcon size={22} className="text-brand" />
            <dt className={label}>Amount Paid</dt>
            <dd className={`${value} font-heading text-2xl font-extrabold text-[#137a46]`}>{formatPKR(p.amount)}</dd>
          </div>
          <div className={row}>
            <AccountBalanceWalletIcon size={22} className="text-brand" />
            <dt className={label}>Payment Method</dt>
            <dd className={value}><Method method={p.method} /></dd>
          </div>
          <div className={row}>
            <ScheduleIcon size={22} className="text-brand" />
            <dt className={label}>Status</dt>
            <dd className={value}><PaymentStatus /></dd>
          </div>
        </dl>

        <h2 className="mt-4 flex items-center gap-3 font-heading text-lg font-bold text-navy"><WorkIcon size={24} className="text-brand" /> Service Details</h2>
        <dl className="mt-1">
          <div className={row}>
            <BalanceIcon size={22} className="text-brand" />
            <dt className={label}>Service Type</dt>
            <dd className={value}>{p.kind === "Consultation" ? `${apt ? `${apt.mode} ` : ""}Consultation` : "Legal Service"}</dd>
          </div>
          <div className={row}>
            <DescriptionIcon size={22} className="text-brand" />
            <dt className={label}>Service</dt>
            <dd className={value}>{p.detail}</dd>
          </div>
          {advocate && (
            <div className={row}>
              <PersonIcon size={22} className="text-brand" />
              <dt className={label}>Advocate</dt>
              <dd className={`${value} flex items-center gap-3`}>
                <Avatar name={advocate.name} photo={advocate.photo} size={44} />
                <span className="min-w-0">
                  <span className="block font-heading font-bold text-navy">{advocate.name}</span>
                  <span className="text-[13px] text-body">Advocate – {advocate.city}</span>
                </span>
              </dd>
            </div>
          )}
          {apt && (
            <div className={row}>
              <CalendarMonthIcon size={22} className="text-brand" />
              <dt className={label}>Consultation Date</dt>
              <dd className={value}>{dateParts(apt.date).long} • {apt.start} – {apt.end}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="m-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#eef7f1] p-4">
        <p className="flex items-center gap-3">
          <ShieldIcon size={34} className="shrink-0 text-brand" />
          <span>
            <span className="block font-heading font-bold text-navy">Need help with this payment?</span>
            <span className="text-sm text-ink">Contact our support team for assistance.</span>
          </span>
        </p>
        <Link href="/client/support" className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand bg-white px-5 py-2 font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-mint">
          Contact Support <ArrowForwardIcon size={18} />
        </Link>
      </div>
    </section>
  );
}

// Decorative barcode: bar and gap widths derived from the transaction id's characters, so each receipt differs.
function Barcode({ code }: { code: string }) {
  const widths = [...code].flatMap((c) => [1 + (c.charCodeAt(0) % 3), 1 + ((c.charCodeAt(0) >> 2) % 2)]);
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  widths.forEach((w, i) => {
    if (i % 2 === 0) bars.push({ x, w });
    x += w;
  });
  return (
    <svg aria-hidden viewBox={`0 0 ${x} 40`} preserveAspectRatio="none" className="h-12 w-56 max-w-full">
      {bars.map((b) => <rect key={b.x} x={b.x} y={0} width={b.w} height={40} fill="#142b3c" />)}
    </svg>
  );
}

export function PaymentReceipt({ p }: { p: Payment }) {
  const rows: [string, React.ReactNode][] = [
    ["Transaction ID", <span key="id" className="font-semibold break-all">#{p.id}</span>],
    ["Date & Time", p.at.replace(" · ", " – ")],
    ["Amount", <span key="amount" className="font-heading text-2xl font-extrabold text-navy">{formatPKR(p.amount)}</span>],
    ["Payment Method", <Method key="method" method={p.method} />],
    ["Status", <PaymentStatus key="status" />],
  ];
  const outline = "inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-brand bg-white px-4 py-2.5 font-heading text-sm font-bold text-brand hover:bg-mint";

  return (
    <section aria-label="Payment receipt" className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft">
      <article className="relative overflow-hidden rounded-lg border border-line bg-white px-6 pt-8 pb-6 text-ink shadow-card">
        <span aria-hidden className="absolute -top-16 -left-16 size-32 rotate-45 bg-linear-to-b from-[#1d7a55] to-brand" />
        <span aria-hidden className="absolute -right-20 -bottom-20 size-40 rotate-45 bg-mint-strong" />
        <div className="relative">
          <Image src="/images/wakeel-connect-logo.png" alt="WakeelConnect" width={186} height={60} sizes="186px" className="mx-auto h-auto w-[170px]" />
          <h2 className="mt-3 text-center font-heading text-2xl font-extrabold text-navy">Payment Receipt</h2>
          <p className="text-center text-sm text-ink">Transaction Details</p>
          <hr className="my-4 border-line" />
          <dl className="grid grid-cols-1 gap-x-4 gap-y-2.5 text-[15px] min-[420px]:grid-cols-[auto_1fr] min-[420px]:items-center">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-ink">{k}:</dt>
                <dd className="text-navy">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex items-center justify-between gap-3 rounded-xl bg-[#eef7f1] px-4 py-3">
            <p className="text-sm text-ink">
              <span className="block font-heading font-bold text-navy">Thank you for using WakeelConnect!</span>
              Your trust helps us serve you better.
            </p>
            <BalanceIcon size={40} className="shrink-0 text-gold" />
          </div>
          <div className="mt-5 flex justify-center">
            <Barcode code={p.id} />
          </div>
        </div>
      </article>
      <div className="grid grid-cols-1 gap-2.5 min-[480px]:grid-cols-3">
        {/* shortcut: receipt download and email need a backend (PDF generation, mail), so they carry data-pending; wire them to
            the payments API. */}
        <button type="button" data-pending="Receipt downloads" className={outline}><DownloadIcon size={20} /> Download Receipt</button>
        <button type="button" data-pending="Emailing receipts" className={outline}><MailIcon size={20} /> Email Receipt</button>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-4 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
          <PrintIcon size={20} /> Print Receipt
        </button>
      </div>
    </section>
  );
}
