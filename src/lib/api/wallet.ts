import "server-only";

import { authed } from "../session";
import { api } from "./http";

// The advocate's money (GET /lawyer/wallet…, lawyer role only): balance, ledger and withdrawals. Earnings arrive as
// `settlement` entries (the 80% share) when a client confirms a completed consultation; a withdrawal is debited when it
// is requested, and a failed or rejected one comes back as `withdrawal_reversal`.

export type PayoutAccount = { bankCode: string; accountNoMasked: string; accountTitle: string };

export type Wallet = {
  availablePkr: number;
  minWithdrawalPkr: number;
  payoutAccount: PayoutAccount | null;
  /** Fees still held for consultations awaiting the client's confirmation; netPkr is the advocate's share. */
  heldEscrow?: { grossPkr: number; commissionPkr: number; netPkr: number };
};

export type LedgerKind = "settlement" | "commission" | "withdrawal" | "withdrawal_reversal" | "adjustment";

export type WalletEntry = {
  kind: LedgerKind;
  deltaPkr: number;
  balanceAfterPkr: number;
  consultationId: string | null;
  withdrawalId: string | null;
  note: string | null;
  at: string;
};

export type WithdrawalStatus = "requested" | "processing" | "paid" | "failed" | "cancelled";

export type Withdrawal = {
  id: string;
  amountPkr: number;
  status: WithdrawalStatus;
  bankCode: string;
  accountNoMasked: string;
  accountTitle: string;
  failureReason: string | null;
  requestedAt: string;
};

export const getWallet = () => authed((token) => api<Wallet>("/lawyer/wallet", { token }));
export const getWalletHistory = () => authed((token) => api<WalletEntry[]>("/lawyer/wallet/history", { token }));
export const getWithdrawals = () => authed((token) => api<Withdrawal[]>("/lawyer/wallet/withdrawals", { token }));
