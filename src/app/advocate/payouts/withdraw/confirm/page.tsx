import type { Metadata } from "next";
import { TipsCard } from "@/components/dashboard/ui";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { WithdrawalConfirm } from "@/components/dashboard/withdrawal";
import { AccountBalanceWalletIcon, InfoIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Confirm Withdrawal — WakeelConnect" };

// Confirm Details, step 2 of the withdrawal flow. No mockup exists; it follows screen 49's layout (design-variants B6).
export default function ConfirmWithdrawalPage() {
  return (
    <>
      <PageBanner
        crumb="Confirm Details"
        parents={[{ label: "Payouts", href: "/advocate/payouts" }, { label: "Withdrawal Request", href: "/advocate/payouts/withdraw" }]}
        icon={<AccountBalanceWalletIcon size={38} />}
        title="Confirm Withdrawal"
        subtitle="Review your withdrawal details before you confirm."
      />
      <WithdrawalConfirm>
        <TipsCard
          title="Important Information"
          icon={<InfoIcon size={26} />}
          tips={["Withdrawals are processed within 1–2 business days.", "No processing fee applies to this withdrawal.", "Make sure your bank details are correct."]}
        />
        <NeedHelpCard />
      </WithdrawalConfirm>
    </>
  );
}
