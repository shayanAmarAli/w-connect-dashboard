import Link from "next/link";
import { ArrowForwardIcon, BarChartIcon, ChatIcon, CheckCircleIcon, StarIcon, ThumbUpIcon, VerifiedUserIcon, WorkspacePremiumIcon } from "../icons";
import { RATING_COUNTS, REVIEWS } from "./reviews-data";
import { findClient } from "./sample-data";
import { Avatar, Card, StatCard } from "./ui";

// Reviews & Ratings (screen 39). The rating, total and satisfied share all come from RATING_COUNTS.
const TOTAL = RATING_COUNTS.reduce((s, n) => s + n, 0);
const AVERAGE = (RATING_COUNTS.reduce((s, n, i) => s + n * (5 - i), 0) / TOTAL).toFixed(1);
const SATISFIED = Math.round(((RATING_COUNTS[0] + RATING_COUNTS[1]) / TOTAL) * 100);

function Stars({ value, size = 20 }: { value: number; size?: number }) {
  return (
    <span role="img" aria-label={`${value} out of 5 stars`} className="inline-flex">
      {[1, 2, 3, 4, 5].map((i) => <StarIcon key={i} size={size} className={i <= Math.round(value) ? "text-gold" : "text-[#d9dee2]"} />)}
    </span>
  );
}

export function ReviewStats() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      <StatCard icon={<StarIcon size={30} />} tile="bg-[#e2f3e9] text-brand" label="Overall Rating" value={AVERAGE}>
        <Stars value={Number(AVERAGE)} size={18} />
      </StatCard>
      <StatCard icon={<ChatIcon size={30} />} tile="bg-[#e2f3e9] text-brand" label="Total Reviews" value={TOTAL} trend="+12%" />
      <StatCard icon={<ThumbUpIcon size={30} />} tile="bg-[#e2f3e9] text-brand" label="Satisfied Clients" value={`${SATISFIED}%`} />
      <StatCard icon={<WorkspacePremiumIcon size={30} />} tile="bg-[#e2f3e9] text-brand" label="Top Rated Advocate" value="#1" />
    </div>
  );
}

export function ClientReviews() {
  return (
    <Card
      icon={<ChatIcon size={26} />}
      title="Client Reviews"
      action={
        // shortcut: there are only four sample reviews, so this stays on the page; point it at a paged list with the reviews API.
        <Link href="/advocate/reviews" className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline">
          View All Reviews <ArrowForwardIcon size={18} />
        </Link>
      }
    >
      <ul className="px-5 pb-2">
        {REVIEWS.map((r) => {
          const c = findClient(r.clientId);
          if (!c) return null;
          return (
            <li key={r.clientId} className="flex flex-wrap items-start gap-x-4 gap-y-2 border-b border-line py-4 last:border-0">
              <Avatar name={c.name} photo={c.photo} size={72} />
              <div className="min-w-0 flex-1 basis-52">
                <p className="flex items-center gap-1.5 font-heading text-lg font-bold text-navy">
                  {c.name} <CheckCircleIcon size={20} className="text-[#14894a]" />
                </p>
                <Stars value={r.rating} />
                <p className="mt-1 text-[15px] text-ink">{r.text}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <span className="text-sm text-body">{r.date}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f4ea] px-2.5 py-1 text-[13px] font-medium text-[#137a46]">
                  <ThumbUpIcon size={15} /> Verified Client
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function RatingBreakdown() {
  return (
    <Card icon={<BarChartIcon size={26} />} title="Rating Breakdown">
      <ul className="space-y-3 px-5 pt-1 pb-5">
        {RATING_COUNTS.map((n, i) => {
          const pct = Math.round((n / TOTAL) * 100);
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

export function YourReputation() {
  return (
    <section className="rounded-2xl border border-line bg-linear-to-br from-[#f4faf6] to-[#dff0e6] p-5 shadow-soft">
      <h2 className="flex items-center gap-3 font-heading text-lg font-bold text-navy">
        <WorkspacePremiumIcon size={30} className="text-brand" /> Your Reputation
      </h2>
      <p className="mt-1 text-sm text-ink">Your professional reputation is excellent!</p>
      <p className="mt-3 flex flex-wrap items-center gap-2">
        <VerifiedUserIcon size={32} className="text-brand" />
        <span className="font-heading text-2xl font-extrabold text-navy">{AVERAGE}/5</span>
        <Stars value={Number(AVERAGE)} size={24} />
      </p>
      <p className="mt-1 text-sm text-body">Based on {TOTAL} client reviews</p>
    </section>
  );
}
