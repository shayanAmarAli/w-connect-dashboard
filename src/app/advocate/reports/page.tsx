import type { Metadata } from "next";
import { ConsultationTrends, EarningsSummary, PeriodBar, ReportPeriodProvider, ReportStats } from "@/components/dashboard/report-period";
import { QuickInsights, ReportActivity, TopCategories, YourPerformance } from "@/components/dashboard/reports";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { MonitoringIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Reports & Analytics — WakeelConnect" };

// Reports & Analytics (screen 58): period tabs, stats, trends, activity and earnings, with categories, insights and the
// Your Performance card (from screen 46) in the rail.
export default function ReportsPage() {
  return (
    <ReportPeriodProvider>
      <PageBanner crumb="Reports & Analytics" icon={<MonitoringIcon size={38} />} title="Reports & Analytics" subtitle="Track your performance, client engagement and earnings insights." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <PeriodBar />
        <ReportStats />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <ConsultationTrends />
            <ReportActivity />
            <EarningsSummary />
          </div>
          <div className="flex flex-col gap-5">
            <TopCategories />
            <QuickInsights />
            <YourPerformance />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </ReportPeriodProvider>
  );
}
