import type { Metadata } from "next";
import { EarningsMiniChart, HistoryStats, LedgerTable } from "@/components/dashboard/earnings-history";
import { NeedHelpCard, PageBanner, QuickActions } from "@/components/dashboard/ui";
import { AccountBalanceIcon, DownloadIcon, PaidIcon, SummarizeIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Earnings History — WakeelConnect" };

// Earnings History (screen 51): the full ledger with type tabs and pages, a small chart and quick actions in the rail.
export default function EarningsHistoryPage() {
  return (
    <>
      <PageBanner crumb="Earnings History" parents={[{ label: "Earnings", href: "/advocate/earnings" }]} icon={<PaidIcon size={40} />} title="Earnings History" subtitle="Track all your earnings, withdrawals and transactions." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <HistoryStats />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <LedgerTable />
          </div>
          <div className="flex flex-col gap-5">
            <EarningsMiniChart />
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
