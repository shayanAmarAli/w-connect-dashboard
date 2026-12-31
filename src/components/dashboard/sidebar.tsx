"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { logOut } from "../auth/actions";
import { BalanceIcon, LogoutIcon } from "../icons";

// Dashboard sidebar shared by the advocate and client dashboards: groups of items, red count badges, the active item,
// Log Out, and the mockups' watermarks (scales of justice over a faint skyline). Phones and tablets get the menu folded
// into a disclosure above the page (no mockup exists for those widths).
export type SidebarItem = { label: string; href: string; icon: React.ReactNode; badge?: number };
export type SidebarGroup = { label?: string; items: SidebarItem[] };

// The active item is the longest href that prefixes the path, so a sub-page marks its own item and the dashboard root
// (which prefixes everything) only matches exactly.
function activeHref(groups: SidebarGroup[], root: string, path: string) {
  return groups
    .flatMap((g) => g.items)
    .filter((i) => path === i.href || (i.href !== root && path.startsWith(`${i.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

// The path is request data on dynamic routes, so the highlighted menu streams in behind <Suspense>; until then the menu
// shows with nothing highlighted.
function ActiveMenu({ groups, root }: { groups: SidebarGroup[]; root: string }) {
  return <Menu groups={groups} active={activeHref(groups, root, usePathname())} />;
}

function Menu({ groups, active }: { groups: SidebarGroup[]; active?: string }) {
  return (
    <>
      {groups.map((group, gi) => (
        <div key={group.label ?? gi} className={gi > 0 ? "mt-4" : undefined}>
          {group.label && <p className="mb-1 px-3 text-[11px] font-semibold tracking-[0.08em] text-white/55 uppercase">{group.label}</p>}
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const current = item.href === active;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium ${current ? "bg-white/15 font-semibold text-white" : "text-white/90 hover:bg-white/10"}`}
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.badge ? (
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#e5342c] text-[11px] font-bold text-white" aria-label={`${item.badge} new`}>
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      <form action={logOut}>
        <button type="submit" className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border border-white/60 px-4 py-2 font-heading text-sm font-semibold text-white hover:bg-white/10">
          <LogoutIcon size={20} /> Log Out
        </button>
      </form>
    </>
  );
}

export function DashboardSidebar({ groups, root }: { groups: SidebarGroup[]; root: string }) {
  return (
    <>
      <details className="group mx-4 mt-4 rounded-2xl bg-brand-deep text-white lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-heading text-sm font-bold [&::-webkit-details-marker]:hidden">
          Dashboard menu
          <span aria-hidden className="transition-transform group-open:rotate-180">▾</span>
        </summary>
        <nav aria-label="Dashboard" className="px-2 pb-4">
          <Suspense fallback={<Menu groups={groups} />}>
            <ActiveMenu groups={groups} root={root} />
          </Suspense>
        </nav>
      </details>

      <aside className="relative hidden w-[260px] shrink-0 overflow-hidden rounded-tr-[28px] rounded-br-[28px] bg-brand-deep text-white lg:block">
        <nav aria-label="Dashboard" className="relative z-10 px-3 pt-5 pb-48">
          <Suspense fallback={<Menu groups={groups} />}>
            <ActiveMenu groups={groups} root={root} />
          </Suspense>
        </nav>
        <BalanceIcon size={150} className="pointer-events-none absolute bottom-16 left-1/2 -translate-x-1/2 text-white/10" />
        <Image src="/images/skyline-left.webp" alt="" width={574} height={321} className="pointer-events-none absolute bottom-0 left-0 h-auto w-full opacity-15 brightness-0 invert" />
      </aside>
    </>
  );
}
