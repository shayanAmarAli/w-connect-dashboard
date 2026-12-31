import type { Metadata } from "next";
import { PaymentHistory, PaymentSummary } from "@/components/client/payments";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { AccountBalanceWalletIcon } from "@/components/icons";
import { getPaymentRows } from "@/lib/api/client";

export const metadata: Metadata = { title: "Payment History — WakeelConnect" };

// Payment History (screen 23): filterable transactions, with the spending summary and help in the right rail.
export default async function PaymentHistoryPage() {
  const payments = await getPaymentRows();
  return (
    <>
      <PageBanner crumb="Payment History" icon={<AccountBalanceWalletIcon size={38} />} title="Payment History" subtitle="View your past payments, receipts and transaction details." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <PaymentHistory payments={payments} />
          </div>
          <div className="flex flex-col gap-5">
            <PaymentSummary payments={payments} />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
