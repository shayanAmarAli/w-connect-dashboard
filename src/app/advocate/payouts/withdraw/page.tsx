import type { Metadata } from "next";
import { TipsCard } from "@/components/dashboard/ui";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { WithdrawalForm } from "@/components/dashboard/withdrawal";
import { AccountBalanceWalletIcon, InfoIcon } from "@/components/icons";
import { getWallet } from "@/lib/api/wallet";

export const metadata: Metadata = { title: "Withdrawal Request — WakeelConnect" };

// Withdrawal Request (screen 49), step 1 of the withdrawal flow. The form and its live summary are client-side.
export default async function WithdrawalRequestPage({ searchParams }: PageProps<"/advocate/payouts/withdraw">) {
  const [wallet, { amount }] = await Promise.all([getWallet(), searchParams]);
  const limits = { available: wallet.availablePkr, min: wallet.minWithdrawalPkr, account: wallet.payoutAccount };
  return (
    <>
      <PageBanner crumb="Withdrawal Request" parents={[{ label: "Payouts", href: "/advocate/payouts" }]} icon={<AccountBalanceWalletIcon size={38} />} title="Withdrawal Request" subtitle="Request a withdrawal of your available balance." />
      <WithdrawalForm limits={limits} initialAmount={typeof amount === "string" && /^\d{1,9}$/.test(amount) ? amount : ""}>
        <TipsCard
          title="Important Information"
          icon={<InfoIcon size={26} />}
          tips={["Withdrawals are processed within 1–2 business days.", "Requests are approved by WakeelConnect before payout.", "Make sure your bank details are correct."]}
        />
        <NeedHelpCard />
      </WithdrawalForm>
    </>
  );
}
