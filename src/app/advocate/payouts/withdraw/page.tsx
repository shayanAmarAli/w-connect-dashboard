import type { Metadata } from "next";
import { TipsCard } from "@/components/dashboard/ui";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { WithdrawalForm } from "@/components/dashboard/withdrawal";
import { AccountBalanceWalletIcon, InfoIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Withdrawal Request — WakeelConnect" };

// Withdrawal Request (screen 49), step 1 of the withdrawal flow. The form and its live summary are client-side.
export default function WithdrawalRequestPage() {
  return (
    <>
      <PageBanner crumb="Withdrawal Request" parents={[{ label: "Payouts", href: "/advocate/payouts" }]} icon={<AccountBalanceWalletIcon size={38} />} title="Withdrawal Request" subtitle="Request a withdrawal of your available balance." />
      <WithdrawalForm>
        <TipsCard
          title="Important Information"
          icon={<InfoIcon size={26} />}
          tips={["Withdrawals are processed within 1–2 business days.", "A small processing fee may apply.", "Make sure your bank details are correct."]}
        />
        <NeedHelpCard />
      </WithdrawalForm>
    </>
  );
}
