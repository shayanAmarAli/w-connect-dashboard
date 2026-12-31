"use client";

import { InfoIcon, RefreshIcon } from "../icons";

// Loading and error states for the dashboard pages (app/{advocate,client}/loading.tsx and error.tsx), which read the API.

export function PageLoading() {
  return (
    <div role="status" className="flex items-center justify-center gap-3 px-5 py-24 text-body">
      <span aria-hidden className="size-5 animate-spin rounded-full border-2 border-brand border-t-transparent" />
      Loading…
    </div>
  );
}

export function PageError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="mx-5 my-10 rounded-2xl border border-line bg-white px-5 py-10 text-center shadow-soft lg:mx-8">
      <h2 className="font-heading text-xl font-bold text-navy">We couldn&apos;t load this page</h2>
      <p className="mt-1 text-[15px] text-body">The server didn&apos;t respond as expected. Please try again in a moment.</p>
      <button type="button" onClick={retry} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
        <RefreshIcon size={20} /> Try again
      </button>
    </div>
  );
}

/** A part of the page that couldn't load while the rest did. */
export function PartialNotice({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-2.5 rounded-xl border border-[#f3d9a4] bg-[#fff8e6] px-4 py-2.5 text-sm text-ink">
      <InfoIcon size={20} className="shrink-0 text-[#b7791f]" />
      <span>{children}</span>
    </p>
  );
}
