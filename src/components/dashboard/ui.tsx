import Image from "next/image";
import type { Status } from "./appointments-data";
import type { DocumentKind } from "./sample-data";
import Link from "next/link";
import {
  ArrowForwardIcon,
  ArrowUpwardIcon,
  BoltIcon,
  CheckCircleIcon,
  CloseIcon,
  DescriptionIcon,
  FolderZipIcon,
  HeadsetMicIcon,
  HomeIcon,
  HourglassTopIcon,
  ImageIcon,
  LightbulbIcon,
  PictureAsPdfIcon,
  TableChartIcon,
} from "../icons";
import { HomeCrumb, SupportLink } from "./section-links";

// Shared dashboard building blocks from the advocate mockups (README §2–3 in website-dashboard-design/docs).

// Page banner: breadcrumb pill, round icon tile, title and subtitle on the left; still-life photo on the right that fades
// into the mint background (generated photo, asset B1).
// Without an icon it is the welcome hero of the dashboard home (screen 31). `parents` are breadcrumb levels between Home and
// this page; `badge` sits at the banner's bottom right (e.g. an appointment's status on screen 42); `tone="danger"` turns the
// icon tile red (a rejected document, screen 63).
type Crumb = { label: string; href: string };

export function PageBanner({ crumb, parents = [], icon, title, subtitle, badge, tone = "brand" }: { crumb: string; parents?: Crumb[]; icon?: React.ReactNode; title: string; subtitle: string; badge?: React.ReactNode; tone?: "brand" | "danger" }) {
  return (
    <section className="relative overflow-hidden bg-linear-to-r from-white via-[#f3f9f5] to-mint">
      <Image
        src="/images/banner.webp"
        alt=""
        width={1493}
        height={373}
        sizes="(min-width: 1280px) 60vw, 100vw"
        preload
        className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[58%] object-cover object-right [mask-image:linear-gradient(to_right,transparent,black_35%)] md:block"
      />
      {/* Right-edge crescent from the mockups: the photo ends in a ")" curve with a pale mint band along it and green filling
          the top-right and bottom-right corners outside it. It stretches with the banner's height; it starts 2px under the
          top bar (whose rounded corner it continues) so fractional scaling can't open a seam. */}
      <svg aria-hidden viewBox="0 0 260 200" preserveAspectRatio="none" className="pointer-events-none absolute -top-0.5 right-0 bottom-0 hidden w-[260px] md:block">
        <defs>
          <linearGradient id="swoosh-banner" gradientUnits="userSpaceOnUse" x1="70" x2="260" y1="0" y2="0">
            <stop offset="0" stopColor="#5fae86" />
            <stop offset="1" stopColor="#2f8a62" />
          </linearGradient>
        </defs>
        <path d="M30,0 C160,0 226,50 226,100 C226,150 160,200 50,200 H260 V0 Z" fill="#d9efe3" fillOpacity="0.75" />
        <path d="M70,0 C190,0 244,50 244,100 C244,150 190,200 90,200 H260 V0 Z" fill="url(#swoosh-banner)" />
      </svg>
      <div className="relative px-5 pt-3 pb-10 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-ink">
          <HomeIcon size={18} className="text-brand" />
          <HomeCrumb className="hover:text-brand" />
          {parents.map((p) => (
            <span key={p.href} className="contents">
              <span aria-hidden className="text-muted">›</span>
              <Link href={p.href} className="hover:text-brand">{p.label}</Link>
            </span>
          ))}
          <span aria-hidden className="text-muted">›</span>
          <span aria-current="page" className="rounded-full bg-mint-strong/70 px-2.5 py-0.5 font-medium">{crumb}</span>
        </nav>
        <div className="mt-3 flex items-center gap-5">
          {icon && (
            <span className={`flex size-[88px] shrink-0 items-center justify-center rounded-full ${tone === "danger" ? "bg-[#fbdcdc]" : "bg-mint-strong/80"}`}>
              <span className={`flex size-[68px] items-center justify-center rounded-full text-white ${tone === "danger" ? "bg-[#e53935]" : "bg-brand"}`}>{icon}</span>
            </span>
          )}
          <div className="min-w-0">
            <h1 className="font-heading text-[28px] leading-tight font-extrabold break-words text-navy sm:text-[42px]">{title}</h1>
            <p className="mt-1 text-[15px] text-ink sm:text-base">{subtitle}</p>
          </div>
        </div>
        {badge && <div className="mt-3 sm:absolute sm:right-5 sm:bottom-8 sm:mt-0 md:right-56">{badge}</div>}
      </div>
    </section>
  );
}

// Person photo, or initials on mint when there is no photo yet.
export function Avatar({ name, photo, size }: { name: string; photo?: string; size: number }) {
  if (photo) return <Image src={photo} alt="" width={size} height={size} sizes={`${size}px`} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />;
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("");
  return (
    <span aria-hidden className="flex shrink-0 items-center justify-center rounded-full bg-mint-strong font-heading text-sm font-bold text-brand" style={{ width: size, height: size }}>
      {initials}
    </span>
  );
}

// Stat card, one style on every dashboard page (design-variants C5): coloured rounded-square tile, label, value with an
// optional trend, and an optional line under it (a note or a button).
export function StatCard({ icon, tile, label, value, trend, trendClass = "text-[#14894a]", children }: { icon: React.ReactNode; tile: string; label: string; value: React.ReactNode; trend?: string; trendClass?: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-soft">
      <span className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${tile}`}>{icon}</span>
      <div className="min-w-0">
        <p className="text-[15px] text-ink">{label}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 font-heading text-xl font-extrabold text-navy">
          {value}
          {trend && (
            <span className={`inline-flex items-center gap-0.5 text-sm font-semibold ${trendClass}`}>
              <ArrowUpwardIcon size={16} />
              {trend}
            </span>
          )}
        </p>
        {children}
      </div>
    </div>
  );
}

// File-type icon (PDF red, DOCX blue, ZIP amber, XLSX green, JPG purple), used by both dashboards.
export function DocIcon({ kind, size = 30 }: { kind: DocumentKind; size?: number }) {
  switch (kind) {
    case "PDF":
      return <PictureAsPdfIcon size={size} className="shrink-0 text-[#d93636]" />;
    case "DOCX":
      return <DescriptionIcon size={size} className="shrink-0 text-[#2563c9]" />;
    case "ZIP":
      return <FolderZipIcon size={size} className="shrink-0 text-[#c98a00]" />;
    case "XLSX":
      return <TableChartIcon size={size} className="shrink-0 text-[#137a46]" />;
    case "JPG":
      return <ImageIcon size={size} className="shrink-0 text-[#6d3fd1]" />;
  }
}

// Appointment status chip (design-variants C6): Confirmed green, Pending amber, Completed blue, Cancelled red.
export function StatusChip({ status }: { status: Status }) {
  switch (status) {
    case "Confirmed":
      return <Chip tone="green" icon={<CheckCircleIcon size={16} />}>Confirmed</Chip>;
    case "Pending":
      return <Chip tone="amber" icon={<HourglassTopIcon size={16} />}>Pending</Chip>;
    case "Completed":
      return <Chip tone="blue" icon={<CheckCircleIcon size={16} />}>Completed</Chip>;
    case "Cancelled":
      return <Chip tone="red" icon={<CloseIcon size={16} />}>Cancelled</Chip>;
  }
}

// Card shell used by every panel: mint header strip with icon, title and an optional action on the right.
export function Card({ icon, title, subtitle, action, children, className = "" }: { icon: React.ReactNode; title: string; subtitle?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`overflow-hidden rounded-2xl border border-line bg-white shadow-soft ${className}`}>
      <header className="flex flex-wrap items-center justify-between gap-3 bg-linear-to-r from-[#f1f8f4] to-white px-5 py-3.5">
        {subtitle ? (
          <div className="flex items-center gap-3">
            <span className="text-brand">{icon}</span>
            <div>
              <h2 className="font-heading text-lg font-bold text-navy">{title}</h2>
              <div className="text-sm text-body">{subtitle}</div>
            </div>
          </div>
        ) : (
          <h2 className="flex items-center gap-3 font-heading text-lg font-bold text-navy">
            <span className="text-brand">{icon}</span>
            {title}
          </h2>
        )}
        {action}
      </header>
      {children}
    </section>
  );
}

export function ViewAll({ href }: { href: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline">
      View All <ArrowForwardIcon size={18} />
    </Link>
  );
}

const TONES = {
  green: "bg-[#e3f4ea] text-[#137a46]",
  blue: "bg-[#e4efff] text-[#2563c9]",
  red: "bg-[#fdeaea] text-[#c62828]",
  amber: "bg-[#fff3d6] text-[#a86b00]",
  orange: "bg-[#ffead6] text-[#c25e00]",
  purple: "bg-[#efe8ff] text-[#6d3fd1]",
} as const;

export function Chip({ tone, icon, children }: { tone: keyof typeof TONES; icon?: React.ReactNode; children: React.ReactNode }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[13px] font-medium whitespace-nowrap ${TONES[tone]}`}>{icon}{children}</span>;
}

// "Need Help?" card with the mint line-art support figure (asset S2; chosen over the photo, flat and cartoon styles, see
// design-variants C1). Phones are too narrow for the figure, so it's hidden there.
export function NeedHelpCard() {
  return (
    <section className="relative flex min-h-[176px] items-center overflow-hidden rounded-2xl border border-line bg-linear-to-br from-[#f4faf6] to-[#dff0e6] p-6 shadow-soft">
      <Image src="/images/support/line-art.webp" alt="" width={611} height={783} sizes="120px" className="pointer-events-none absolute right-3 bottom-0 hidden h-[150px] w-auto sm:block" />
      <div className="relative sm:pr-28">
        <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-navy">
          <HeadsetMicIcon size={30} className="shrink-0 text-brand" />
          Need Help?
        </h2>
        <p className="mt-1 text-sm text-ink">Our support team is here to assist you.</p>
        <SupportLink className="mt-3 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand bg-white/70 px-5 py-2 font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-white">
          Contact Support <ArrowForwardIcon size={18} />
        </SupportLink>
      </div>
    </section>
  );
}

// Checklist card for tips and insights (several right rails).
export function TipsCard({ title, icon = <LightbulbIcon size={26} />, tips }: { title: string; icon?: React.ReactNode; tips: string[] }) {
  return (
    <Card icon={icon} title={title}>
      <ul className="flex flex-col gap-2.5 px-5 pt-1 pb-5 text-[14px] text-ink">
        {tips.map((t) => (
          <li key={t} className="flex items-start gap-2.5">
            <CheckCircleIcon size={20} className="mt-px shrink-0 text-[#14894a]" /> {t}
          </li>
        ))}
      </ul>
    </Card>
  );
}

// Quick-action tiles in a right rail (screens 31, 35, ...). `sub` adds a short line under a tile's label.
export function QuickActions({ items, title = "Quick Actions" }: { items: { label: string; href: string; icon: React.ReactNode; sub?: string }[]; title?: string }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4 shadow-soft">
      <h2 className="flex items-center gap-2 font-heading text-lg font-bold text-navy">
        <BoltIcon size={22} className="text-brand" /> {title}
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {items.map((a) => (
          <li key={a.label}>
            <Link href={a.href} className="flex h-full flex-col items-center gap-1.5 rounded-xl border border-line bg-[#f7faf8] px-2 py-3 text-center text-[13px] leading-tight text-ink hover:border-brand hover:bg-mint">
              <span className="text-brand">{a.icon}</span>
              {a.label}
              {a.sub && <span className="text-[12px] text-muted">{a.sub}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
