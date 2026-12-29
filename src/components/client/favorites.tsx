"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CalendarMonthIcon, ChatIcon, FavoriteIcon, LocationOnIcon, SearchIcon, StarIcon, VerifiedIcon, VerifiedUserIcon } from "../icons";
import { SITE } from "../site-url";
import { Chip } from "../dashboard/ui";
import { type Advocate, FAVORITE_ADVOCATE_IDS, findAdvocate } from "./client-data";

// Favorites (screen 18): the client's saved advocates with search, Message and Book Consultation. The ⋮ menu is
// omitted because the mockup doesn't say what it holds.

const FAVORITES = FAVORITE_ADVOCATE_IDS.map(findAdvocate).filter((a): a is Advocate => a !== undefined);

export function FavoriteAdvocates() {
  const [query, setQuery] = useState("");
  // shortcut: removals live only in this page (they reset on reload); save them with the favourites API.
  const [removed, setRemoved] = useState<string[]>([]);
  const [lastRemoved, setLastRemoved] = useState<Advocate | null>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  // The removed card's button is gone, so keyboard focus moves to Undo instead of falling back to the page.
  useEffect(() => {
    if (lastRemoved) undoRef.current?.focus();
  }, [lastRemoved]);

  const saved = FAVORITES.filter((a) => !removed.includes(a.id));
  const q = query.trim().toLowerCase();
  const rows = saved.filter((a) => !q || [a.name, a.area, a.city, ...a.tags].join(" ").toLowerCase().includes(q));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-mint px-4 py-2 font-heading text-[15px] font-bold text-navy">
          <FavoriteIcon size={20} className="text-brand" /> {saved.length} Saved Advocates
        </span>
        <label className="flex w-full min-w-0 items-center rounded-full border border-line bg-white px-4 py-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 sm:w-[360px]">
          <span className="sr-only">Search your favorite advocates</span>
          <SearchIcon size={20} className="mr-2 shrink-0 text-muted" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search your favorite advocates..." className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted" />
        </label>
      </div>

      <p role="status" className="text-sm text-ink empty:hidden">
        {lastRemoved && (
          <>
            Removed {lastRemoved.name} from favorites.{" "}
            <button
              ref={undoRef}
              type="button"
              onClick={() => {
                setRemoved((ids) => ids.filter((id) => id !== lastRemoved.id));
                setLastRemoved(null);
              }}
              className="font-semibold text-brand hover:underline"
            >
              Undo
            </button>
          </>
        )}
      </p>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white px-5 py-10 text-center text-sm text-muted shadow-soft">{saved.length === 0 ? "You have no saved advocates." : "No saved advocates match your search."}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {rows.map((a) => (
            <li key={a.id} className="grid gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft md:grid-cols-[1fr_auto] 2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_auto] 2xl:items-center">
              <div className="flex min-w-0 gap-4">
                <div className="relative shrink-0">
                  <Image src={a.photo} alt="" width={112} height={112} sizes="112px" className="size-24 rounded-xl object-cover sm:size-28" />
                  <button
                    type="button"
                    aria-label={`Remove ${a.name} from favorites`}
                    onClick={() => {
                      setRemoved((ids) => [...ids, a.id]);
                      setLastRemoved(a);
                    }}
                    className="absolute -top-2 -right-2 flex size-8 items-center justify-center rounded-full border-2 border-white bg-brand text-white hover:bg-brand-deep"
                  >
                    <FavoriteIcon size={16} />
                  </button>
                </div>
                <div className="min-w-0">
                  <h3 className="flex items-center gap-1.5 font-heading text-lg font-bold text-navy">
                    <a href={`${SITE}/lawyers/${a.id}`} className="hover:text-brand hover:underline">{a.name}</a>
                    <VerifiedIcon size={20} className="shrink-0 text-[#14894a]" />
                  </h3>
                  <p className="text-sm text-body">{a.area} Advocate</p>
                  <p className="mt-1 flex flex-wrap items-center gap-1 text-sm text-ink">
                    <span role="img" aria-label={`Rated ${a.rating} out of 5`} className="flex">
                      {[1, 2, 3, 4, 5].map((n) => <StarIcon key={n} size={18} className={n <= Math.round(a.rating) ? "text-gold" : "text-line"} />)}
                    </span>
                    <span className="ml-1 font-semibold">{a.rating}</span>
                    <span className="text-body">({a.reviews} reviews)</span>
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {a.tags.map((t) => (
                      <li key={t} className="rounded-lg bg-mint px-2 py-1 text-[12px] font-medium text-navy">{t}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="min-w-0 md:col-span-2 md:row-start-2 2xl:col-span-1 2xl:row-start-auto 2xl:border-l 2xl:border-line 2xl:pl-4">
                <p className="text-[15px] text-ink">{a.bio}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Chip tone="green" icon={<LocationOnIcon size={16} />}>{a.city}</Chip>
                  <Chip tone="green" icon={<VerifiedUserIcon size={16} />}>Verified</Chip>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 md:row-start-1 md:flex-col md:col-start-2 2xl:col-start-3">
                <Link href="/client/messages" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 font-heading text-sm font-bold whitespace-nowrap text-white hover:bg-brand-deep">
                  <ChatIcon size={18} /> Message
                </Link>
                <a href={`${SITE}/book-consultation`} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border-[1.5px] border-brand px-4 py-2.5 font-heading text-sm font-bold whitespace-nowrap text-navy hover:bg-mint">
                  <CalendarMonthIcon size={18} className="text-brand" /> Book Consultation
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
