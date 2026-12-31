import type { Metadata } from "next";
import { ClientReviews, RatingBreakdown, ReviewStats, YourReputation } from "@/components/dashboard/reviews";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { StarIcon } from "@/components/icons";
import { getMyReviews } from "@/lib/api/reviews";

export const metadata: Metadata = { title: "Reviews & Ratings — WakeelConnect" };

// Reviews & Ratings (screen 39): rating stats and client reviews, with the breakdown and reputation in the right rail.
export default async function ReviewsPage() {
  const reviews = await getMyReviews();
  return (
    <>
      <PageBanner crumb="Reviews & Ratings" icon={<StarIcon size={38} />} title="Reviews & Ratings" subtitle="See what your clients say about your services." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <ReviewStats reviews={reviews} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <ClientReviews reviews={reviews} />
          </div>
          <div className="flex flex-col gap-5">
            <RatingBreakdown reviews={reviews} />
            <YourReputation reviews={reviews} />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
