"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "../site-url";

// Links whose target depends on which dashboard the page is in (/advocate or /client): shared parts like the page
// banner and the Need Help? card are used by both.
function useSection() {
  return usePathname().startsWith("/client") ? "client" : "advocate";
}

export function HomeCrumb({ className }: { className?: string }) {
  return <Link href={`/${useSection()}`} className={className}>Home</Link>;
}

// Clients have their own Help & Support page; advocates go to the website's contact page.
export function SupportLink({ className, children }: { className?: string; children: React.ReactNode }) {
  return useSection() === "client" ? <Link href="/client/support" className={className}>{children}</Link> : <a href={`${SITE}/contact`} className={className}>{children}</a>;
}
