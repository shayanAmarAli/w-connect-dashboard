import type { Metadata } from "next";
import { RateConsultation, RatingSummary, ReviewList, ReviewStats } from "@/components/client/reviews";
import { PageBanner, TipsCard } from "@/components/dashboard/ui";
import { StarIcon, VerifiedUserIcon } from "@/components/icons";

export const metadata: Metadata = { title: "My Reviews & Ratings — WakeelConnect" };

// My Reviews & Ratings (screen 30): stats, the client's reviews and pending ones, with the rating summary in the rail.
// The mockup has no Need Help card here.
export default function MyReviewsPage() {
  return (
    <>
      <PageBanner crumb="Reviews & Ratings" icon={<StarIcon size={38} />} title="My Reviews & Ratings" subtitle="Share your experience and rate the advocates you've consulted." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <ReviewStats />
            <ReviewList />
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
