import { BarChartIcon, ChatIcon, CheckCircleIcon, StarIcon, ThumbUpIcon, VerifiedUserIcon, WorkspacePremiumIcon } from "../icons";
import { formatDate } from "@/lib/format";
import type { MyReview } from "@/lib/api/reviews";
import { PagedList } from "./pager";
import { ReviewReply } from "./review-reply";
import { Avatar, Card, StatCard } from "./ui";

// Reviews & Ratings (screen 39), from GET /reviews/mine. Every figure is computed from that list, so they always agree.
// The API doesn't share reviewers' names, so each review is headed by the matter it was about.

function summary(reviews: MyReview[]) {
  const counts = [5, 4, 3, 2, 1].map((stars) => reviews.filter((r) => Math.round(r.overall) === stars).length);
  const total = reviews.length;
  return {
    counts,
    total,
    average: total ? (reviews.reduce((s, r) => s + r.overall, 0) / total).toFixed(1) : "–",
    satisfied: total ? Math.round(((counts[0] + counts[1]) / total) * 100) : 0,
  };
}

function Stars({ value, size = 20 }: { value: number; size?: number }) {
  return (
    <span role="img" aria-label={`${value} out of 5 stars`} className="inline-flex">
      {[1, 2, 3, 4, 5].map((i) => <StarIcon key={i} size={size} className={i <= Math.round(value) ? "text-gold" : "text-[#d9dee2]"} />)}
    </span>
  );
}

export function ReviewStats({ reviews }: { reviews: MyReview[] }) {
  const { total, average, satisfied } = summary(reviews);
  const unanswered = reviews.filter((r) => !r.response).length;
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      <StatCard icon={<StarIcon size={30} />} tile="bg-[#e2f3e9] text-brand" label="Overall Rating" value={average}>
        {total > 0 && <Stars value={Number(average)} size={18} />}
      </StatCard>
      <StatCard icon={<ChatIcon size={30} />} tile="bg-[#e2f3e9] text-brand" label="Total Reviews" value={total} />
      <StatCard icon={<ThumbUpIcon size={30} />} tile="bg-[#e2f3e9] text-brand" label="Satisfied Clients" value={`${satisfied}%`} />
      {/* The mockup's "Top Rated Advocate #1" has no source; reviews still waiting for a reply do. */}
      <StatCard icon={<WorkspacePremiumIcon size={30} />} tile="bg-[#e2f3e9] text-brand" label="Awaiting Your Reply" value={unanswered} />
    </div>
  );
}

export function ClientReviews({ reviews }: { reviews: MyReview[] }) {
  return (
    <Card icon={<ChatIcon size={26} />} title="Client Reviews">
      {reviews.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-muted">No reviews yet. Clients can review you after a completed consultation or case.</p>
      ) : (
        <PagedList
          className="px-5 pb-2"
          size={10}
          label="Review pages"
          noun="reviews"
          items={reviews.map((r) => {
            const heading = r.matter ?? "Consultation";
            return (
              <li key={r.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 border-b border-line py-4 last:border-0">
                <Avatar name={heading} size={72} />
                <div className="min-w-0 flex-1 basis-52">
                  <p className="font-heading text-lg font-bold text-navy">{heading}</p>
                  <Stars value={r.overall} />
                  {r.comment && <p className="mt-1 text-[15px] text-ink">{r.comment}</p>}
                  {r.response ? (
                    <div className="mt-3 rounded-xl bg-[#f1f8f4] px-4 py-3 text-[15px] text-ink">
                      <p className="mb-0.5 flex items-center gap-1.5 font-heading text-sm font-bold text-navy">
                        <CheckCircleIcon size={18} className="text-brand" /> Your reply
                      </p>
                      {r.response}
                    </div>
                  ) : (
                    <ReviewReply id={r.id} />
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-sm text-body">{formatDate(r.createdAt)}</span>
                  {/* Reviews come only from completed engagements (GET /reviews/eligible), so every reviewer is a real client. */}
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f4ea] px-2.5 py-1 text-[13px] font-medium text-[#137a46]">
                    <ThumbUpIcon size={15} /> Verified Client
                  </span>
                </div>
              </li>
            );
          })}
        />
      )}
    </Card>
  );
}

export function RatingBreakdown({ reviews }: { reviews: MyReview[] }) {
  const { counts, total } = summary(reviews);
  return (
    <Card icon={<BarChartIcon size={26} />} title="Rating Breakdown">
      <ul className="space-y-3 px-5 pt-1 pb-5">
        {counts.map((n, i) => {
          const pct = total ? Math.round((n / total) * 100) : 0;
          const stars = 5 - i;
          return (
            <li key={stars} className="flex items-center gap-3 text-[15px] text-ink">
              <span className="w-16 shrink-0">{stars} {stars === 1 ? "Star" : "Stars"}</span>
              <span aria-hidden className="h-3 flex-1 overflow-hidden rounded-full bg-[#e6eeea]">
                <span className="block h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
              </span>
              <span className="w-10 shrink-0 text-right">{pct}%</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function YourReputation({ reviews }: { reviews: MyReview[] }) {
  const { total, average } = summary(reviews);
  return (
    <section className="rounded-2xl border border-line bg-linear-to-br from-[#f4faf6] to-[#dff0e6] p-5 shadow-soft">
      <h2 className="flex items-center gap-3 font-heading text-lg font-bold text-navy">
        <WorkspacePremiumIcon size={30} className="text-brand" /> Your Reputation
      </h2>
      {total === 0 ? (
        <p className="mt-1 text-sm text-ink">Your rating appears once clients start reviewing you.</p>
      ) : (
        <>
          <p className="mt-3 flex flex-wrap items-center gap-2">
            <VerifiedUserIcon size={32} className="text-brand" />
            <span className="font-heading text-2xl font-extrabold text-navy">{average}/5</span>
            <Stars value={Number(average)} size={24} />
          </p>
          <p className="mt-1 text-sm text-body">Based on {total} client {total === 1 ? "review" : "reviews"}</p>
        </>
      )}
    </section>
  );
}
