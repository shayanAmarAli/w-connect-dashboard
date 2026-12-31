"use client";

import { PageError } from "@/components/dashboard/page-states";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <PageError reset={reset} />;
}
