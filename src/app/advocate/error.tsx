"use client";

import { PageError } from "@/components/dashboard/page-states";

// retry() re-fetches the failed segment's server data; reset() would only re-render what already failed.
export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <PageError retry={retry} />;
}
