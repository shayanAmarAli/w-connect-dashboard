import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PaymentDetails, PaymentReceipt } from "@/components/client/payments";
import { PageBanner } from "@/components/dashboard/ui";
import { ReceiptLongIcon } from "@/components/icons";
import { getPaymentRows } from "@/lib/api/client";

export const metadata: Metadata = { title: "Payment Details — WakeelConnect" };

// Payment Details & Receipt (screen 24): transaction and service details beside the printable receipt. The API has no
// single-payment read, so the page picks the payment from the user's own history (another user's id is a 404).
export default async function PaymentDetailsPage({ params }: PageProps<"/client/payments/[id]">) {
  const [{ id }, payments] = await Promise.all([params, getPaymentRows()]);
  const p = payments.find((row) => row.id === id);
  if (!p) notFound();

  return (
    <>
      <PageBanner
        crumb="Payment Details"
        parents={[{ label: "Payment History", href: "/client/payments" }]}
        icon={<ReceiptLongIcon size={38} />}
        title="Payment Details & Receipt"
        subtitle="View detailed information about your transaction and download receipt."
      />
      <div className="relative -mt-5 grid grid-cols-1 gap-5 px-5 lg:px-8 xl:grid-cols-[11fr_9fr]">
        <div className="min-w-0">
          <PaymentDetails p={p} />
        </div>
        <div className="min-w-0">
          <PaymentReceipt p={p} />
        </div>
      </div>
    </>
  );
}
