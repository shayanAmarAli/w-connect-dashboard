import type { Metadata } from "next";
import { PayoutAccountCard } from "@/components/dashboard/payout-account";
import { QuickTips, SupportedMethods, WithdrawalHistory, WithdrawalSummary } from "@/components/dashboard/payouts";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { AccountBalanceWalletIcon } from "@/components/icons";
import { getWallet, getWithdrawals } from "@/lib/api/wallet";

export const metadata: Metadata = { title: "Payout Methods — WakeelConnect" };

// Payout Methods (screen 48): the payout account and past withdrawals, with the balance, supported methods and tips in the
// rail. Pending = withdrawals not yet paid out (already debited from the balance).
export default async function PayoutsPage() {
  const [wallet, withdrawals] = await Promise.all([getWallet(), getWithdrawals()]);
  const pending = withdrawals.filter((w) => w.status === "requested" || w.status === "processing").reduce((s, w) => s + w.amountPkr, 0);
  return (
    <>
      <PageBanner crumb="Payouts" icon={<AccountBalanceWalletIcon size={38} />} title="Payout Methods" subtitle="Manage your withdrawal methods and payout preferences." />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_420px]">
        <div className="flex min-w-0 flex-col gap-5">
          <PayoutAccountCard account={wallet.payoutAccount} />
          <WithdrawalHistory withdrawals={withdrawals} />
        </div>
        <div className="flex flex-col gap-5">
          <WithdrawalSummary available={wallet.availablePkr} pending={pending} />
          <SupportedMethods />
          <QuickTips />
          <NeedHelpCard />
        </div>
      </div>
    </>
  );
}
