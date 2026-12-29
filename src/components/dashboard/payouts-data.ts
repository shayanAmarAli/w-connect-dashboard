// Sample money data for advocate "Ayesha Khan" until there is a payouts API, shared by Payouts (48), the withdrawal flow
// (49 → confirm → 50), Earnings History (51) and Reports (58). It agrees with Earnings (38): PKR 72,500 available,
// PKR 125,000 earned this month, and the Dec 15 PKR 50,000 withdrawal still Processing. Where the mockups disagree
// (51's "Pending Balance 52,500", 48's "Pending Withdrawal 2,000", 51's dates), these values win.

export const AVAILABLE_BALANCE = 72_500;
export const MIN_WITHDRAWAL = 5_000;
export const NOTE_MAX = 200;
// Sample flow: requests are dated Dec 15, 2025, so 1–2 business days lands on Dec 16–17.
export const ESTIMATED_ARRIVAL = "Dec 16 – 17, 2025";

export type PayoutMethod = {
  id: string;
  kind: "bank" | "wallet";
  name: string;
  provider: string;
  details: string[];
  short: string; // e.g. "HBL Bank ****9012"
  verified: boolean;
  primary?: boolean;
};

// Provider logos are not drawn (official files needed); the UI shows the provider name with a generic icon.
export const PAYOUT_METHODS: PayoutMethod[] = [
  { id: "hbl", kind: "bank", name: "Bank Account", provider: "HBL Bank", details: ["Account No: 1234-5678-9012", "IBAN: PK36HABB0123456789012"], short: "HBL Bank ****9012", verified: true, primary: true },
  { id: "jazzcash", kind: "wallet", name: "JazzCash Wallet", provider: "JazzCash", details: ["+92 300 1234567"], short: "JazzCash ****4567", verified: false },
  { id: "easypaisa", kind: "wallet", name: "Easypaisa Wallet", provider: "Easypaisa", details: ["+92 321 9876543"], short: "Easypaisa ****6543", verified: true },
];

export function findMethod(id: string) {
  return PAYOUT_METHODS.find((m) => m.id === id);
}

// Money statuses (design-variants C6): Processing (blue), Completed (green).
export type MoneyStatus = "Processing" | "Completed";
export type EntryType = "Earning" | "Withdrawal" | "Adjustment";

export type LedgerEntry = {
  id: string;
  date: string;
  time: string;
  description: string;
  type: EntryType;
  amount: number; // PKR, negative for money out
  status: MoneyStatus;
  method?: string; // payout method id, withdrawals only
};

// December 2025, newest first. The first four match Earnings' Recent Transactions; earnings add up to PKR 125,000
// (consultation fees 85,000 + service charges 40,000, as on Earnings' stat cards).
export const LEDGER: LedgerEntry[] = [
  { id: "tx-1211", date: "Dec 20, 2025", time: "05:10 PM", description: "Consultation Payment (Property Dispute)", type: "Earning", amount: 20_000, status: "Completed" },
  { id: "tx-1210", date: "Dec 18, 2025", time: "12:40 PM", description: "Consultation Payment (Family Law)", type: "Earning", amount: 15_000, status: "Completed" },
  { id: "wd-2025-1247", date: "Dec 15, 2025", time: "03:45 PM", description: "Withdrawal Request", type: "Withdrawal", amount: -50_000, status: "Processing", method: "hbl" },
  { id: "tx-1208", date: "Dec 12, 2025", time: "04:15 PM", description: "Consultation Payment (Consumer Rights)", type: "Earning", amount: 18_000, status: "Completed" },
  { id: "tx-1207", date: "Dec 11, 2025", time: "09:00 AM", description: "Balance Correction (November Statement)", type: "Adjustment", amount: 1_500, status: "Completed" },
  { id: "tx-1206", date: "Dec 09, 2025", time: "11:20 AM", description: "Consultation Payment (Criminal Defense)", type: "Earning", amount: 17_000, status: "Completed" },
  { id: "tx-1205", date: "Dec 08, 2025", time: "03:00 PM", description: "Service Charge (Legal Notice)", type: "Earning", amount: 10_000, status: "Completed" },
  { id: "wd-2025-1198", date: "Dec 05, 2025", time: "10:30 AM", description: "Withdrawal Request", type: "Withdrawal", amount: -25_000, status: "Completed", method: "easypaisa" },
  { id: "tx-1203", date: "Dec 03, 2025", time: "01:15 PM", description: "Service Charge (Contract Review)", type: "Earning", amount: 18_000, status: "Completed" },
  { id: "tx-1202", date: "Dec 02, 2025", time: "01:10 PM", description: "Consultation Payment (Corporate Law)", type: "Earning", amount: 15_000, status: "Completed" },
  { id: "tx-1201", date: "Dec 01, 2025", time: "10:00 AM", description: "Service Charge (Document Drafting)", type: "Earning", amount: 12_000, status: "Completed" },
];

export const WITHDRAWALS = LEDGER.filter((e) => e.type === "Withdrawal");
export const TOTAL_EARNINGS = LEDGER.filter((e) => e.type === "Earning").reduce((s, e) => s + e.amount, 0);
export const WITHDRAWN = -WITHDRAWALS.reduce((s, e) => s + e.amount, 0);
export const PENDING_WITHDRAWAL = -WITHDRAWALS.filter((e) => e.status === "Processing").reduce((s, e) => s + e.amount, 0);

export function pkr(n: number) {
  return `PKR ${Math.abs(n).toLocaleString("en-US")}`;
}

export function signedPkr(n: number) {
  return `${n < 0 ? "-" : "+"} ${pkr(n)}`;
}

// The withdrawal flow carries its values in the query string, which anyone can edit: only a whole-rupee amount within
// the limits and a verified method pass.
export function parseWithdrawal(q: { get(name: string): string | null }) {
  const raw = q.get("amount") ?? "";
  const amount = /^\d{1,9}$/.test(raw) ? Number(raw) : NaN;
  const method = findMethod(q.get("method") ?? "");
  return {
    rawAmount: /^\d{1,9}$/.test(raw) ? raw : "",
    amount: amount >= MIN_WITHDRAWAL && amount <= AVAILABLE_BALANCE ? amount : undefined,
    method: method?.verified ? method : undefined,
    note: (q.get("note") ?? "").slice(0, NOTE_MAX),
  };
}

export function withdrawalQuery(v: { amount: number | string; method: string; note?: string }) {
  const p = new URLSearchParams({ amount: String(v.amount), method: v.method });
  if (v.note) p.set("note", v.note);
  return p.toString();
}
