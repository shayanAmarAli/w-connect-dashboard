import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { WithdrawalDone } from "@/components/dashboard/withdrawal";
import { AccountBalanceWalletIcon } from "@/components/icons";
import { getWithdrawals } from "@/lib/api/wallet";

export const metadata: Metadata = { title: "Withdrawal Confirmation — WakeelConnect" };

// Withdrawal Confirmation (screen 50): the request Confirm Withdrawal just created (?id=), read back from the API.
export default async function WithdrawalDonePage({ searchParams }: PageProps<"/advocate/payouts/withdraw/done">) {
  const [withdrawals, { id }] = await Promise.all([getWithdrawals(), searchParams]);
  const withdrawal = withdrawals.find((w) => w.id === id);
  if (!withdrawal) notFound();
  return (
    <>
      <PageBanner crumb="Confirmation" parents={[{ label: "Payouts", href: "/advocate/payouts" }]} icon={<AccountBalanceWalletIcon size={38} />} title="Withdrawal Confirmation" subtitle="Your withdrawal request has been successfully submitted." />
      <WithdrawalDone withdrawal={withdrawal}>
        <NeedHelpCard />
      </WithdrawalDone>
    </>
  );
}
