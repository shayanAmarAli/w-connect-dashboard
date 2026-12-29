import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PAYMENTS, findPayment } from "@/components/client/client-data";
import { PaymentDetails, PaymentReceipt } from "@/components/client/payments";
import { PageBanner } from "@/components/dashboard/ui";
import { ReceiptLongIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Payment Details — WakeelConnect" };

// Every sample payment gets a prerendered page; other ids are a 404.
export function generateStaticParams() {
  return PAYMENTS.map((p) => ({ id: p.id }));
}

// Payment Details & Receipt (screen 24): transaction and service details beside the printable receipt.
export default async function PaymentDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const p = findPayment((await params).id);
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
