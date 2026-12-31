import { redirect } from "next/navigation";
import { Suspense } from "react";
import { homeFor, requireUser } from "@/lib/session";

// Opens the signed-in user's dashboard (advocate for lawyers, client otherwise), or the login page.
export default function Home() {
  return (
    <Suspense>
      <ToDashboard />
    </Suspense>
  );
}

async function ToDashboard(): Promise<never> {
  redirect(homeFor(await requireUser()));
}
