"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError } from "@/lib/api/http";
import type { PayoutAccount, Withdrawal } from "@/lib/api/wallet";
import { withAuth } from "@/lib/session";

// Payout account and withdrawal requests (lawyer role; the backend checks it). Inputs come from the browser, so they are
// re-checked here; the backend validates again and its `detail` is safe to show.

export type Failure = { error: string };

const fail = (e: unknown): Failure => ({ error: e instanceof ApiError ? e.detail : "Something went wrong. Please try again." });
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max + 1) : "");

export async function savePayoutAccount(input: { bankCode: string; accountNo: string; accountTitle: string; cnic: string }): Promise<Failure | undefined> {
  const bankCode = str(input?.bankCode, 40);
  const accountNo = str(input?.accountNo, 40).replace(/[\s-]/g, "").toUpperCase();
  const accountTitle = str(input?.accountTitle, 100);
  const cnic = str(input?.cnic, 15).replace(/-/g, "");
  if (bankCode.length < 2 || bankCode.length > 40) return { error: "Enter your bank's name." };
  if (!/^[A-Z0-9]{6,34}$/.test(accountNo)) return { error: "Enter a valid account number or IBAN (6–34 letters and digits)." };
  if (accountTitle.length < 2 || accountTitle.length > 100) return { error: "Enter the account title as it appears at your bank." };
  if (cnic && !/^\d{13}$/.test(cnic)) return { error: "CNIC must be 13 digits." };
  try {
    await withAuth((token) => api<PayoutAccount>("/lawyer/wallet/payout-account", { method: "PUT", token, body: { bankCode, accountNo, accountTitle, cnic: cnic || null } }));
  } catch (e) {
    return fail(e);
  }
  refresh();
}

/** Debits the wallet now (the backend's rule) and opens the confirmation of the created request. */
export async function requestWithdrawal(amountPkr: number): Promise<Failure | undefined> {
  if (!Number.isInteger(amountPkr) || amountPkr < 1 || amountPkr > 1_000_000_000) return { error: "Enter a whole-rupee amount." };
  let created: Withdrawal;
  try {
    created = await withAuth((token) => api<Withdrawal>("/lawyer/wallet/withdrawals", { method: "POST", token, body: { amountPkr } }));
  } catch (e) {
    return fail(e);
  }
  redirect(`/advocate/payouts/withdraw/done?id=${encodeURIComponent(created.id)}`);
}
