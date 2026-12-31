import Image from "next/image";
import Link from "next/link";
import { ExpandMoreIcon, HomeIcon, LanguageIcon, NotificationsIcon } from "./icons";
import { PersonPhoto } from "./person-photo";
import { SITE } from "./site-url";

// Dashboard top bar from the mockups: the website's logo and nav (links go to the website, a separate project), then the
// bell and the signed-in user. Mirrors the website's site-header.tsx; keep the two in step when the nav changes.
const NAV = [
  { label: "Find a Lawyer", href: "/find-a-lawyer", menu: true },
  { label: "Our Services", href: "/services", menu: true },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About Us", href: "/about" },
  { label: "Blogs", href: "/blogs" },
];

export type Account = { name: string; role: string; photoUrl?: string | null; notifications: number; profileHref: string; notificationsHref: string };

// Without `account` (while the signed-in user loads) the bell and user chip are left out.
export function TopBar({ account }: { account?: Account }) {
  return (
    <header className="relative z-20 bg-white">
      {/* The bar's rounded bottom-right corner with green behind it, running into the page banner's right-edge crescent
          (dashboard/ui.tsx), as in the mockups. */}
      <svg aria-hidden viewBox="0 0 120 68" preserveAspectRatio="none" className="pointer-events-none absolute top-0 right-0 hidden h-full w-[120px] xl:block">
        <defs>
          <linearGradient id="swoosh-header" gradientUnits="userSpaceOnUse" x1="0" x2="120" y1="0" y2="0">
            <stop offset="0" stopColor="#4a9e74" />
            <stop offset="1" stopColor="#2f8a62" />
          </linearGradient>
        </defs>
        <path d="M0,68 C66,68 120,30.4 120,0 V68 Z" fill="url(#swoosh-header)" />
      </svg>
      <div className="relative flex h-[68px] items-center justify-between gap-4 px-5 lg:px-8">
        <div className="flex items-center gap-6">
          <a href={SITE} aria-label="WakeelConnect home" className="shrink-0">
            <Image src="/images/wakeel-connect-logo.png" alt="WakeelConnect" width={155} height={50} sizes="155px" preload className="h-auto w-[132px] sm:w-[155px]" />
          </a>
          <span aria-hidden className="hidden h-9 w-px bg-line xl:block" />
          <nav aria-label="Website" className="hidden items-center gap-5 xl:flex">
            <a href={SITE} className="flex items-center gap-1.5 py-2 text-[13px] font-medium whitespace-nowrap text-ink hover:text-brand">
              <HomeIcon size={18} />
              Home
            </a>
            {NAV.map((item) => (
              <a key={item.label} href={SITE + item.href} className="flex items-center gap-0.5 text-[13px] font-medium whitespace-nowrap text-ink hover:text-brand">
                {item.label}
                {item.menu && <ExpandMoreIcon size={16} />}
              </a>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <details className="group relative hidden xl:block">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-ink hover:bg-mint [&::-webkit-details-marker]:hidden">
              <LanguageIcon size={20} />
              EN
              <ExpandMoreIcon size={16} />
            </summary>
            <ul className="absolute top-full right-0 mt-2 w-36 rounded-xl border border-line bg-white p-1 text-sm shadow-card">
              <li>
                <span aria-current="true" className="block rounded-lg bg-mint px-3 py-2 font-semibold text-brand">English</span>
              </li>
            </ul>
          </details>
          {account && (
            <>
              <Link href={account.notificationsHref} aria-label={`Notifications, ${account.notifications} unread`} className="relative flex size-10 items-center justify-center rounded-full text-brand hover:bg-mint">
                <NotificationsIcon size={24} />
                {account.notifications > 0 && (
                  <span aria-hidden className="absolute top-0.5 right-0.5 flex size-[18px] items-center justify-center rounded-full bg-[#e5342c] text-[10px] font-bold text-white ring-2 ring-white">
                    {account.notifications > 99 ? "99+" : account.notifications}
                  </span>
                )}
              </Link>
              <span aria-hidden className="hidden h-9 w-px bg-line sm:block" />
              {/* The mockup's chevron implies an account menu, which isn't designed yet; for now this links to the profile. */}
              <Link href={account.profileHref} className="flex items-center gap-2.5 rounded-full py-1 pr-2 pl-1 hover:bg-mint xl:mr-14">
                <PersonPhoto name={account.name} photoUrl={account.photoUrl} px={40} className="size-10 rounded-full" />
                <span className="hidden leading-tight sm:block">
                  <span className="flex items-center gap-0.5 font-heading text-sm font-bold text-ink">
                    {account.name} <ExpandMoreIcon size={16} />
                  </span>
                  <span className="block text-xs text-muted">{account.role}</span>
                </span>
              </Link>
            </>
          )}
          {/* Below xl the website nav doesn't fit, so it moves into this menu (not in the mockup). */}
          <details className="group relative xl:hidden">
            <summary aria-label="Website menu" className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full border border-line text-ink [&::-webkit-details-marker]:hidden">
              <svg width="18" height="18" viewBox="120 -840 720 720" fill="currentColor" aria-hidden className="group-open:hidden">
                <path d="M120-240v-80h720v80H120Zm0-200v-80h720v80H120Zm0-200v-80h720v80H120Z" />
              </svg>
              <svg width="14" height="14" viewBox="200 -760 560 560" fill="currentColor" aria-hidden className="hidden group-open:block">
                <path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
              </svg>
            </summary>
            <nav aria-label="Website" className="absolute top-full right-0 mt-3 flex w-56 flex-col gap-1 rounded-2xl border border-line bg-white p-2 shadow-card">
              <a href={SITE} className="rounded-xl px-4 py-2.5 text-sm font-medium text-ink hover:bg-mint">Home</a>
              {NAV.map((item) => (
                <a key={item.label} href={SITE + item.href} className="rounded-xl px-4 py-2.5 text-sm font-medium text-ink hover:bg-mint">{item.label}</a>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
