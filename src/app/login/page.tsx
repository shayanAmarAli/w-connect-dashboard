import Image from "next/image";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { SITE } from "@/components/site-url";

export const metadata = { title: "Log In — WakeelConnect Dashboard" };

// Dashboard login (no mockup; built from the dashboard's own parts). Uses the same session cookies as the website.
// ?next= is the dashboard page to return to.
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-b from-white via-[#f3f9f5] to-mint px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
        <a href={SITE} aria-label="WakeelConnect home" className="mx-auto block w-fit">
          <Image src="/images/wakeel-connect-logo.png" alt="WakeelConnect" width={155} height={50} sizes="155px" preload />
        </a>
        <h1 className="mt-5 text-center font-heading text-2xl font-extrabold text-navy">Log in to your dashboard</h1>
        <p className="mt-1 mb-6 text-center text-[15px] text-body">For advocates and clients.</p>
        <Suspense fallback={<LoginForm />}>
          <LoginWithNext searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function LoginWithNext({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : undefined} />;
}
