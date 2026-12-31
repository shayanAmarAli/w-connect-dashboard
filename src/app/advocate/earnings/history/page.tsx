import type { Metadata } from "next";
import { EarningsMiniChart, HistoryStats, LedgerTable } from "@/components/dashboard/earnings-history";
import { NeedHelpCard, PageBanner, QuickActions } from "@/components/dashboard/ui";
import { earningsPeriods, ledgerRows, monthSummary } from "@/components/dashboard/wallet-view";
import { AccountBalanceIcon, DownloadIcon, PaidIcon, SummarizeIcon } from "@/components/icons";
import { getWallet, getWalletHistory, getWithdrawals } from "@/lib/api/wallet";

export const metadata: Metadata = { title: "Earnings History — WakeelConnect" };

// Earnings History (screen 51): the full wallet ledger with type tabs and pages, this month's chart and quick actions in
// the rail.
export default async function EarningsHistoryPage() {
  const [wallet, history, withdrawals] = await Promise.all([getWallet(), getWalletHistory(), getWithdrawals()]);
  return (
    <>
      <PageBanner crumb="Earnings History" parents={[{ label: "Earnings", href: "/advocate/earnings" }]} icon={<PaidIcon size={40} />} title="Earnings History" subtitle="Track all your earnings, withdrawals and transactions." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <HistoryStats available={wallet.availablePkr} summary={monthSummary(history)} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <LedgerTable rows={ledgerRows(history, withdrawals)} />
          </div>
          <div className="flex flex-col gap-5">
            <EarningsMiniChart period={earningsPeriods(history)[0]} />
            {/* shortcut: no report file exists yet, so Download Report opens Reports (which has Export Report). */}
            <QuickActions
              items={[
                { label: "Download Report", href: "/advocate/reports", icon: <DownloadIcon size={24} /> },
                { label: "View Summary", href: "/advocate/earnings", icon: <SummarizeIcon size={24} /> },
                { label: "Request Withdrawal", href: "/advocate/payouts/withdraw", icon: <AccountBalanceIcon size={24} /> },
              ]}
            />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
