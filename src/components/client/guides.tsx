"use client";

import Image from "next/image";
import { useState } from "react";
import type { PostCard } from "@/lib/api/client";
import { ArrowForwardIcon, BalanceIcon, GavelIcon, GroupsIcon, HomeIcon, ListAltIcon, RequestQuoteIcon, ScheduleIcon, SearchIcon, StarIcon, WorkIcon } from "../icons";
import { SITE } from "../site-url";
import { Card } from "../dashboard/ui";

// Legal Guides (screen 19; design-variants B11): topic tabs and search over the website's published blog posts (GET
// /blog/topics, /blog/posts), each opening its article on the website.

// Icon and thumbnail per known topic (closest glyphs in the set); any other topic gets the scales and no photo.
const TOPIC_LOOK: Record<string, { icon: (size: number) => React.ReactNode; thumb?: string }> = {
  "Family Law": { icon: (s) => <GroupsIcon size={s} />, thumb: "/images/articles/family.webp" },
  "Property & Real Estate": { icon: (s) => <HomeIcon size={s} />, thumb: "/images/articles/property.webp" },
  "Criminal Law": { icon: (s) => <GavelIcon size={s} />, thumb: "/images/articles/civil.webp" },
  "Labour & Employment Law": { icon: (s) => <WorkIcon size={s} />, thumb: "/images/articles/business.webp" },
  "Tax Law": { icon: (s) => <RequestQuoteIcon size={s} />, thumb: "/images/articles/tax.webp" },
};
const look = (topic: string) => TOPIC_LOOK[topic] ?? { icon: (s: number) => <BalanceIcon size={s} /> };

export function GuideBrowser({ posts, topics }: { posts: PostCard[]; topics: string[] }) {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const rows = posts.filter((g) => tab === "all" || g.topic === tab).filter((g) => !q || `${g.title} ${g.excerpt} ${g.topic}`.toLowerCase().includes(q));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Filter guides by topic" className="flex flex-wrap gap-2">
          {["all", ...topics].map((t) => {
            const active = t === tab;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(t)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${active ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand [&_svg]:text-brand"}`}
              >
                {t === "all" ? <ListAltIcon size={18} /> : look(t).icon(18)}
                {t === "all" ? `All Topics (${posts.length})` : t}
              </button>
            );
          })}
        </div>
        <label className="flex min-w-0 flex-1 basis-56 items-center rounded-full border border-line bg-white px-4 py-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
          <span className="sr-only">Search guides</span>
          <SearchIcon size={20} className="mr-2 shrink-0 text-muted" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search guides..." className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted" />
        </label>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white px-5 py-10 text-center text-sm text-muted shadow-soft">{posts.length ? "No guides match your search." : "No guides published yet."}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {rows.map((g) => {
            const { icon, thumb } = look(g.topic);
            return (
              <li key={g.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
                {/* A topic photo where there is one; the topic icon shows on mint while it loads. */}
                <div className="relative flex h-36 items-center justify-center bg-linear-to-br from-[#f1f8f4] to-mint-strong text-brand">
                  {icon(64)}
                  {thumb && <Image src={thumb} alt="" fill sizes="(min-width: 1536px) 33vw, (min-width: 640px) 45vw, 100vw" className="object-cover" />}
                  <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg border border-brand/20 bg-mint px-2.5 py-1 text-[13px] font-semibold text-navy [&_svg]:text-brand">
                    {icon(16)} {g.topic}
                  </span>
                </div>
                <div className="flex flex-1 flex-col px-4 pt-3 pb-4">
                  <h3 className="font-heading text-[17px] font-bold text-navy">{g.title}</h3>
                  <p className="mt-1 line-clamp-3 flex-1 text-sm text-ink">{g.excerpt}</p>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-[13px] text-body">
                      <ScheduleIcon size={18} /> {g.readMins} min read
                    </span>
                    <a href={`${SITE}/blogs/${g.slug}`} aria-label={`Read more: ${g.title}`} className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold text-brand hover:bg-mint">
                      Read More <ArrowForwardIcon size={16} />
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// The API lists featured posts first, so the first five are the editors' picks.
export function PopularGuides({ posts }: { posts: PostCard[] }) {
  const popular = posts.slice(0, 5);
  return (
    <Card icon={<StarIcon size={26} />} title="Popular Guides">
      <ol className="flex flex-col gap-3 px-5 pt-1 pb-4">
        {popular.map((g, i) => (
          <li key={g.id}>
            <a href={`${SITE}/blogs/${g.slug}`} className="flex items-center gap-3 text-[15px] text-ink hover:text-brand">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand font-heading text-sm font-bold text-white">{i + 1}</span>
              {g.title}
            </a>
          </li>
        ))}
      </ol>
      <a href={`${SITE}/blogs`} className="mx-5 mb-5 inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline">
        View All Guides <ArrowForwardIcon size={18} />
      </a>
    </Card>
  );
}
