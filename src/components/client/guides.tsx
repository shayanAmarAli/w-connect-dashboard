"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowForwardIcon, BalanceIcon, GavelIcon, GroupsIcon, HomeIcon, ListAltIcon, RequestQuoteIcon, ScheduleIcon, SearchIcon, StarIcon, WorkIcon } from "../icons";
import { SITE } from "../site-url";
import { Card } from "../dashboard/ui";
import { GUIDES, type GuideTopic, POPULAR_GUIDE_SLUGS } from "./guides-data";

// Legal Guides (screen 19; design-variants B11): topic tabs and search over guide cards that open the website article.

// Closest icons in the set: briefcase for Business, scales for Civil, invoice for Tax (no calculator or family glyph).
const TOPIC_ICONS: Record<GuideTopic, (size: number) => React.ReactNode> = {
  "Property Law": (s) => <HomeIcon size={s} />,
  "Family Law": (s) => <GroupsIcon size={s} />,
  "Civil Law": (s) => <BalanceIcon size={s} />,
  "Tax Law": (s) => <RequestQuoteIcon size={s} />,
  "Business Law": (s) => <WorkIcon size={s} />,
  "Legal Process": (s) => <GavelIcon size={s} />,
};

const TABS = ["all", "Property Law", "Family Law", "Civil Law", "Tax Law"] as const;

export function GuideBrowser() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const rows = GUIDES.filter((g) => tab === "all" || g.topic === tab).filter((g) => !q || `${g.title} ${g.text} ${g.topic}`.toLowerCase().includes(q));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Filter guides by topic" className="flex flex-wrap gap-2">
          {TABS.map((t) => {
            const active = t === tab;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(t)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${active ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand [&_svg]:text-brand"}`}
              >
                {t === "all" ? <ListAltIcon size={18} /> : TOPIC_ICONS[t](18)}
                {t === "all" ? `All Topics (${GUIDES.length})` : t}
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
        <p className="rounded-2xl border border-line bg-white px-5 py-10 text-center text-sm text-muted shadow-soft">No guides match your search.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {rows.map((g) => (
            <li key={g.slug} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
              {/* The same thumbnail as the website article; the topic icon shows on mint while it loads. */}
              <div className="relative flex h-36 items-center justify-center bg-linear-to-br from-[#f1f8f4] to-mint-strong text-brand">
                {TOPIC_ICONS[g.topic](64)}
                <Image src={g.thumb} alt="" fill sizes="(min-width: 1536px) 300px, (min-width: 640px) 45vw, 100vw" className="object-cover" />
                <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg border border-brand/20 bg-mint px-2.5 py-1 text-[13px] font-semibold text-navy [&_svg]:text-brand">
                  {TOPIC_ICONS[g.topic](16)} {g.topic}
                </span>
              </div>
              <div className="flex flex-1 flex-col px-4 pt-3 pb-4">
                <h3 className="font-heading text-[17px] font-bold text-navy">{g.title}</h3>
                <p className="mt-1 flex-1 text-sm text-ink">{g.text}</p>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 text-[13px] text-body">
                    <ScheduleIcon size={18} /> {g.minutes} min read
                  </span>
                  <a href={`${SITE}/blogs/${g.slug}`} aria-label={`Read more: ${g.title}`} className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold text-brand hover:bg-mint">
                    Read More <ArrowForwardIcon size={16} />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function PopularGuides() {
  const popular = POPULAR_GUIDE_SLUGS.map((s) => GUIDES.find((g) => g.slug === s)).filter((g) => g !== undefined);
  return (
    <Card icon={<StarIcon size={26} />} title="Popular Guides">
      <ol className="flex flex-col gap-3 px-5 pt-1 pb-4">
        {popular.map((g, i) => (
          <li key={g.slug}>
            <a href={`${SITE}/blogs/${g.slug}`} className="flex items-center gap-3 text-[15px] text-ink hover:text-brand">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand font-heading text-sm font-bold text-white">{i + 1}</span>
              {g.title}
            </a>
          </li>
        ))}
      </ol>
      <a href={`${SITE}/blogs`} className="mx-5 mb-5 inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline">
        View All Popular <ArrowForwardIcon size={18} />
      </a>
    </Card>
  );
}
