"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";

// Client-side paging for lists that can grow without bound (reviews, documents, appointments). The page buttons are
// windowed, so a list of hundreds of pages still fits on one line.

/** Page numbers to show: the first, the last and the current page's neighbours, with "…" for each gap of 2 or more. */
export function pageWindow(page: number, pages: number): (number | "…")[] {
  const keep = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  return keep.flatMap((p, i) => {
    const gap = i === 0 ? 0 : p - keep[i - 1];
    return gap === 2 ? [p - 1, p] : gap > 2 ? (["…", p] as const) : [p];
  });
}

/** The current page of `rows`; the page is clamped when filtering shrinks the list. */
export function usePage<T>(rows: T[], size: number) {
  const [wanted, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const page = Math.min(wanted, pages);
  return { page, pages, setPage, shown: rows.slice((page - 1) * size, page * size), from: (page - 1) * size + 1, total: rows.length };
}

const btn = "flex size-9 items-center justify-center rounded-full border font-heading text-sm font-bold";

export function Pager({ page, pages, onPage, label }: { page: number; pages: number; onPage: (page: number) => void; label: string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-2">
      <button type="button" aria-label="Previous page" disabled={page === 1} onClick={() => onPage(page - 1)} className={`${btn} border-line text-ink hover:border-brand disabled:opacity-40`}>
        <ChevronLeftIcon size={20} />
      </button>
      {pageWindow(page, pages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} aria-hidden className="px-1 text-muted">…</span>
        ) : (
          <button key={p} type="button" aria-label={`Page ${p}`} aria-current={p === page ? "page" : undefined} onClick={() => onPage(p)} className={`${btn} ${p === page ? "border-brand bg-brand text-white" : "border-line text-ink hover:border-brand"}`}>
            {p}
          </button>
        ),
      )}
      <button type="button" aria-label="Next page" disabled={page === pages} onClick={() => onPage(page + 1)} className={`${btn} border-line text-ink hover:border-brand disabled:opacity-40`}>
        <ChevronRightIcon size={20} />
      </button>
    </nav>
  );
}

/** A server-rendered list (already-built <li> items) shown a page at a time. */
export function PagedList({ items, size, label, noun, className }: { items: React.ReactNode[]; size: number; label: string; noun: string; className?: string }) {
  const { page, pages, setPage, shown, from, total } = usePage(items, size);
  return (
    <>
      <ul className={className}>{shown}</ul>
      {pages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
          <Pager page={page} pages={pages} onPage={setPage} label={label} />
          <p className="text-sm text-ink">Showing {from}–{from + shown.length - 1} of {total} {noun}</p>
        </div>
      )}
    </>
  );
}
