import Link from "next/link";
import type { Payment, ProblemSummary } from "@/lib/api/client";
import { formatDate, formatPkr, formatTime, pktDay } from "@/lib/format";
import { ArrowForwardIcon, CalendarMonthIcon, ChatIcon, DescriptionIcon, ScheduleIcon } from "../icons";
import { dateParts } from "../dashboard/appointments-data";
import { Card, Chip, StatCard, StatusChip, ViewAll } from "../dashboard/ui";
import { PersonPhoto } from "../person-photo";
import { SITE } from "../site-url";
import { type ClientAppointment, modeLabel } from "./appointments-data";
import { PAYMENT_STATUS } from "./payments-data";

// Client dashboard home (screen 12): counts, recent activity and the next appointment, from the client's consultations,
// briefs, cases and payments (the page loads them).

const viewLink = "mt-1 inline-flex items-center gap-1 font-heading text-sm font-bold text-brand hover:underline";

// A null count couldn't be loaded and shows "—".
export function ClientStatRow({ briefs, upcoming, unread }: { briefs: number | null; upcoming: number | null; unread: number | null }) {
  const stats = [
    { label: "My Briefs", value: briefs ?? "—", href: "/client/briefs", icon: <DescriptionIcon size={30} />, tile: "bg-[#e2f3e9] text-brand" },
    { label: upcoming === 1 ? "Upcoming Appointment" : "Upcoming Appointments", value: upcoming ?? "—", href: "/client/appointments", icon: <CalendarMonthIcon size={30} />, tile: "bg-[#e1edff] text-[#2563c9]" },
    { label: "Unread Messages", value: unread ?? "—", href: "/client/messages", icon: <ChatIcon size={30} />, tile: "bg-[#efe8ff] text-[#6d3fd1]" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {stats.map((s) => (
        <StatCard key={s.href} icon={s.icon} tile={s.tile} label={s.label} value={s.value}>
          <Link href={s.href} className={viewLink} aria-label={`View ${s.label}`}>
            View <ArrowForwardIcon size={16} />
          </Link>
        </StatCard>
      ))}
    </div>
  );
}

const BRIEF_CHIP: Record<ProblemSummary["status"], React.ReactNode> = {
  open: <Chip tone="blue">Open</Chip>,
  proposal_accepted: <Chip tone="green">Advocate Assigned</Chip>,
  closed: <Chip tone="amber">Closed</Chip>,
};

// The next booked consultation, the latest brief and the latest payment, each when there is one, newest (or upcoming) first.
// `incomplete`: some of the lists behind it couldn't load, so "nothing yet" can't be claimed.
export function ClientRecentActivity({ next, brief, payment, incomplete }: { next?: ClientAppointment; brief?: ProblemSummary; payment?: Payment; incomplete?: boolean }) {
  const items = [
    ...(next ? [{ key: "appointment", at: next.scheduledAt, text: <>Consultation scheduled with {next.lawyer?.name ?? next.lawyerName ?? "your advocate"} at {formatTime(next.scheduledAt)}.</>, chip: <StatusChip status={next.chip} /> }] : []),
    ...(brief ? [{ key: "brief", at: brief.postedAt, text: <>Your legal brief ‘{brief.title}’ was posted.</>, chip: BRIEF_CHIP[brief.status] }] : []),
    ...(payment ? [{ key: "payment", at: payment.at, text: <>Payment of {formatPkr(payment.amountPkr)}.</>, chip: <Chip tone={PAYMENT_STATUS[payment.status].tone}>{PAYMENT_STATUS[payment.status].label}</Chip> }] : []),
  ].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <Card icon={<ScheduleIcon size={26} />} title="Recent Activity" action={<ViewAll href="/client/notifications" />}>
      {items.length === 0 ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">{incomplete ? "Your recent activity couldn't be loaded. Refresh the page to try again." : "Nothing yet. Post a brief or book a consultation to get started."}</p>
      ) : (
        <ol className="px-5 pt-1 pb-4">
          {items.map((it, i) => (
            <li key={it.key} className="relative flex flex-wrap items-start gap-x-5 gap-y-1.5 pb-5 pl-7 last:pb-1">
              {i < items.length - 1 && <span aria-hidden className="absolute top-3 bottom-0 left-[5px] w-0.5 bg-brand/30" />}
              <span aria-hidden className="absolute top-1.5 left-0 size-3 rounded-full bg-brand" />
              <span className="w-[100px] shrink-0 text-[14px] text-body">{formatDate(it.at)}</span>
              <span className="min-w-[160px] flex-1 text-[14px] text-ink">{it.text}</span>
              {it.chip}
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

// `a` is null when the consultations couldn't load.
export function ClientUpcomingAppointment({ a }: { a?: ClientAppointment | null }) {
  const name = a?.lawyer?.name ?? a?.lawyerName ?? "Advocate";
  return (
    <Card
      icon={<CalendarMonthIcon size={26} />}
      title="Upcoming Appointment"
      action={
        <Link href="/client/appointments" className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline">
          View Details <ArrowForwardIcon size={18} />
        </Link>
      }
    >
      {a === null ? (
        <p className="px-5 pt-1 pb-5 text-sm text-muted">Your appointments couldn&apos;t be loaded. Refresh the page to try again.</p>
      ) : !a ? (
        <div className="px-5 pt-1 pb-5 text-sm text-muted">
          You have no upcoming appointments.{" "}
          <a href={`${SITE}/find-a-lawyer`} className="font-semibold text-brand hover:underline">Book a consultation</a>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-5 px-5 pt-2 pb-5">
          <PersonPhoto name={name} photoUrl={a.lawyer?.photoUrl ?? a.lawyerPhotoUrl} px={112} className="size-28 rounded-full" />
          <div className="min-w-[180px] flex-1 space-y-1">
            <p className="font-heading text-xl font-bold text-navy">{name}</p>
            {a.lawyer && <p className="text-[15px] text-ink">Advocate – {a.lawyer.city}</p>}
            <p className="flex items-center gap-2 text-[14px] text-ink"><CalendarMonthIcon size={18} className="text-brand" /> {dateParts(pktDay(a.scheduledAt)).long} at {formatTime(a.scheduledAt)}</p>
            <p className="flex items-center gap-2 text-[14px] text-ink"><ScheduleIcon size={18} className="text-brand" /> {modeLabel(a.mode)}</p>
          </div>
          <Link href="/client/consultations" className="inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 font-heading text-sm font-bold whitespace-nowrap text-white hover:bg-brand-deep">
            Open <ArrowForwardIcon size={18} />
          </Link>
        </div>
      )}
    </Card>
  );
}
