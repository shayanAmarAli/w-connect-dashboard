import type { Metadata } from "next";
import { TipsCard } from "@/components/dashboard/ui";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { WithdrawalConfirm } from "@/components/dashboard/withdrawal";
import { AccountBalanceWalletIcon, InfoIcon } from "@/components/icons";
import { getWallet } from "@/lib/api/wallet";

export const metadata: Metadata = { title: "Confirm Withdrawal — WakeelConnect" };

// Confirm Details, step 2 of the withdrawal flow. No mockup exists; it follows screen 49's layout (design-variants B6).
export default async function ConfirmWithdrawalPage({ searchParams }: PageProps<"/advocate/payouts/withdraw/confirm">) {
  const [wallet, { amount }] = await Promise.all([getWallet(), searchParams]);
  const limits = { available: wallet.availablePkr, min: wallet.minWithdrawalPkr, account: wallet.payoutAccount };
  const value = typeof amount === "string" && /^\d{1,9}$/.test(amount) ? Number(amount) : 0;
  return (
    <>
      <PageBanner
        crumb="Confirm Details"
        parents={[{ label: "Payouts", href: "/advocate/payouts" }, { label: "Withdrawal Request", href: "/advocate/payouts/withdraw" }]}
        icon={<AccountBalanceWalletIcon size={38} />}
        title="Confirm Withdrawal"
        subtitle="Review your withdrawal details before you confirm."
      />
      <WithdrawalConfirm limits={limits} amount={value}>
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
