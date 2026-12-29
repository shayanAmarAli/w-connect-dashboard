import type { Metadata } from "next";
import { PayoutMethodsCard, QuickTips, SupportedMethods, WithdrawalHistory, WithdrawalSummary } from "@/components/dashboard/payouts";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { AccountBalanceWalletIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Payout Methods — WakeelConnect" };

// Payout Methods (screen 48): payout accounts and past withdrawals, with the balance, supported methods and tips in the rail.
export default function PayoutsPage() {
  return (
    <>
      <PageBanner crumb="Payouts" icon={<AccountBalanceWalletIcon size={38} />} title="Payout Methods" subtitle="Manage your withdrawal methods and payout preferences." />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[1fr_420px]">
        <div className="flex min-w-0 flex-col gap-5">
          <PayoutMethodsCard />
          <WithdrawalHistory />
        </div>
        <div className="flex flex-col gap-5">
          <WithdrawalSummary />
          <SupportedMethods />
          <QuickTips />
          <NeedHelpCard />
        </div>
      </div>
    </>
  );
}
