import type { Metadata } from "next";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { WithdrawalDone } from "@/components/dashboard/withdrawal";
import { AccountBalanceWalletIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Withdrawal Confirmation — WakeelConnect" };

// Withdrawal Confirmation (screen 50), the end of the sample withdrawal flow (see withdrawal.tsx: nothing is submitted yet).
export default function WithdrawalDonePage() {
  return (
    <>
      <PageBanner crumb="Confirmation" parents={[{ label: "Payouts", href: "/advocate/payouts" }]} icon={<AccountBalanceWalletIcon size={38} />} title="Withdrawal Confirmation" subtitle="Your withdrawal request has been successfully submitted." />
      <WithdrawalDone>
        <NeedHelpCard />
      </WithdrawalDone>
    </>
  );
}
