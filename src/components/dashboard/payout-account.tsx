"use client";

import { useState, useTransition } from "react";
import type { PayoutAccount } from "@/lib/api/wallet";
import { AccountBalanceIcon, AddIcon, CheckCircleIcon, CreditCardIcon, EditIcon } from "../icons";
import { reach } from "../reach";
import { Card, Chip } from "./ui";
import { savePayoutAccount } from "./wallet-actions";

// Your Payout Methods (screen 48): the advocate's one payout account (the backend keeps a single bank account per
// advocate and never returns the full number), with an inline form to add or replace it. The mockup's extra wallet rows
// and per-row menu (remove, set primary) have no backend, so they're left out.

const field = "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-[15px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

export function PayoutAccountCard({ account }: { account: PayoutAccount | null }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  // onSubmit rather than <form action>, which would clear the fields when the save fails.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "");
    setError(null);
    start(async () => {
      const result = await reach(savePayoutAccount({ bankCode: get("bankCode"), accountNo: get("accountNo"), accountTitle: get("accountTitle"), cnic: get("cnic") }));
      if (result) setError(result.error);
      else setEditing(false);
    });
  }

  return (
    <Card
      icon={<CreditCardIcon size={26} />}
      title="Your Payout Method"
      action={
        !editing && (
          <button type="button" onClick={() => setEditing(true)} className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-line bg-white px-4 py-1.5 font-heading text-sm font-bold text-navy hover:border-brand">
            {account ? <EditIcon size={18} className="text-brand" /> : <AddIcon size={18} className="text-brand" />} {account ? "Change Account" : "Add Bank Account"}
          </button>
        )
      }
    >
      <div className="px-3 pb-3">
        {editing ? (
          <form onSubmit={submit} className="grid gap-3 rounded-xl border border-line p-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-semibold text-ink">
              Bank
              <input name="bankCode" required maxLength={40} defaultValue={account?.bankCode} placeholder="e.g. HBL" className={field} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold text-ink">
              Account Title
              <input name="accountTitle" required maxLength={100} defaultValue={account?.accountTitle} autoComplete="name" className={field} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold text-ink">
              Account Number or IBAN
              <input name="accountNo" required maxLength={40} autoComplete="off" placeholder="PK36HABB0123456789012" className={field} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold text-ink">
              <span>CNIC <span className="font-normal text-body">(optional)</span></span>
              <input name="cnic" inputMode="numeric" maxLength={15} autoComplete="off" placeholder="35202-1234567-8" className={field} />
            </label>
            {error && <p role="alert" className="rounded-xl bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#c62828] sm:col-span-2">{error}</p>}
            <div className="flex flex-wrap justify-end gap-2 sm:col-span-2">
              <button type="button" onClick={() => { setEditing(false); setError(null); }} className="rounded-xl border-[1.5px] border-line px-5 py-2.5 font-heading text-sm font-bold text-navy hover:border-brand">
                Cancel
              </button>
              <button type="submit" disabled={pending} className="rounded-xl bg-brand px-6 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep disabled:opacity-60">
                {pending ? "Saving…" : "Save Account"}
              </button>
            </div>
            <p className="text-[13px] text-body sm:col-span-2">For your security the full account number is never shown again after saving; re-enter it to change the account.</p>
          </form>
        ) : account ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-brand/60 bg-mint p-3">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-mint-strong text-navy">
              <AccountBalanceIcon size={34} />
            </span>
            <div className="min-w-[180px] flex-1 text-[14px] leading-snug text-ink">
              <p className="flex flex-wrap items-center gap-2 font-heading text-[17px] font-bold text-navy">
                Bank Account <span className="rounded-md bg-[#cfe9da] px-2 py-0.5 text-xs font-semibold text-brand">Primary</span>
              </p>
              <p>{account.bankCode}</p>
              <p>Account No: {account.accountNoMasked}</p>
              <p>Title: {account.accountTitle}</p>
            </div>
            <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Saved</Chip>
          </div>
        ) : (
          <p className="px-2 pt-1 pb-5 text-center text-sm text-muted">No payout account yet. Add a bank account to withdraw your earnings.</p>
        )}
      </div>
    </Card>
  );
}
