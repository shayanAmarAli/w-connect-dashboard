import type { Metadata } from "next";
import { KpiRow, RecentTransactions, RequestWithdrawal } from "@/components/dashboard/earnings";
import { EarningsOverview } from "@/components/dashboard/earnings-charts";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { earningsPeriods, ledgerRows, monthSummary } from "@/components/dashboard/wallet-view";
import { PaidIcon } from "@/components/icons";
import { getWallet, getWalletHistory, getWithdrawals } from "@/lib/api/wallet";

export const metadata: Metadata = { title: "Earnings — WakeelConnect" };

// Earnings (screen 38): stats, the earnings chart and latest transactions from the wallet API, with quick withdrawal and
// help in the right rail.
export default async function EarningsPage() {
  const [wallet, history, withdrawals] = await Promise.all([getWallet(), getWalletHistory(), getWithdrawals()]);
  return (
    <>
      <PageBanner crumb="Earnings" icon={<PaidIcon size={40} />} title="Earnings" subtitle="Track your earnings, view transactions and request withdrawals." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <KpiRow wallet={wallet} summary={monthSummary(history)} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <EarningsOverview periods={earningsPeriods(history)} />
            <RecentTransactions rows={ledgerRows(history, withdrawals)} />
          </div>
          <div className="flex flex-col gap-5">
            <RequestWithdrawal available={wallet.availablePkr} />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
