import type { Metadata } from "next";
import { type PendingReview, RateConsultation, RatingSummary, ReviewList, ReviewStats } from "@/components/client/reviews";
import { PageBanner, TipsCard } from "@/components/dashboard/ui";
import { StarIcon, VerifiedUserIcon } from "@/components/icons";
import { getEligible, getMyConsultations } from "@/lib/api/client";

export const metadata: Metadata = { title: "My Reviews & Ratings — WakeelConnect" };

// My Reviews & Ratings (screen 30): stats, the client's reviews and pending ones, with the rating summary in the rail.
// The mockup has no Need Help card here. ?tab=pending opens Pending Reviews; ?lawyer=<id> (from a past appointment) also
// opens that advocate's review form.
export default async function MyReviewsPage({ searchParams }: PageProps<"/client/reviews">) {
  const [consultations, { tab, lawyer }] = await Promise.all([getMyConsultations(), searchParams]);
  const completed = consultations.filter((c) => c.status === "completed");
  const lawyers = new Map(completed.flatMap((c) => (c.lawyerId ? [[c.lawyerId, c] as const] : [])));
  const eligible = await Promise.all([...lawyers].map(async ([id, c]) => ({ c, engagements: await getEligible(id) })));
  const pending: PendingReview[] = eligible.flatMap(({ c, engagements }) =>
    engagements.map((engagement) => ({
      engagement,
      lawyer: { id: c.lawyerId ?? "", name: c.lawyer?.name ?? c.lawyerName ?? "Advocate", primary: c.lawyer?.primary ?? "", photoUrl: c.lawyer?.photoUrl ?? c.lawyerPhotoUrl },
    })),
  );
  const openLawyer = typeof lawyer === "string" ? lawyer : undefined;

  return (
    <>
      <PageBanner crumb="Reviews & Ratings" icon={<StarIcon size={38} />} title="My Reviews & Ratings" subtitle="Share your experience and rate the advocates you've consulted." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <ReviewStats completed={completed.length} />
            <ReviewList pending={pending} initialTab={tab === "pending" || openLawyer ? "pending" : "mine"} openLawyer={openLawyer} />
          </div>
          <div className="flex flex-col gap-5">
            <RatingSummary />
            <RateConsultation />
            <TipsCard
              title="Why Your Review Matters?"
              icon={<VerifiedUserIcon size={26} />}
              tips={["Helps others find the right advocate.", "Builds trust on the platform.", "Encourages better legal services."]}
            />
          </div>
        </div>
      </div>
    </>
  );
}
