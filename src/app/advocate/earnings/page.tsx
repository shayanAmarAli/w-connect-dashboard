import type { Metadata } from "next";
import { KpiRow, RecentTransactions, RequestWithdrawal } from "@/components/dashboard/earnings";
import { EarningsOverview } from "@/components/dashboard/earnings-charts";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { PaidIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Earnings — WakeelConnect" };

// Earnings (screen 38): stats, the month's chart and latest transactions, with quick withdrawal and help in the right rail.
export default function EarningsPage() {
  return (
    <>
      <PageBanner crumb="Earnings" icon={<PaidIcon size={40} />} title="Earnings" subtitle="Track your earnings, view transactions and request withdrawals." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <KpiRow />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <EarningsOverview />
            <RecentTransactions />
          </div>
          <div className="flex flex-col gap-5">
            <RequestWithdrawal />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
