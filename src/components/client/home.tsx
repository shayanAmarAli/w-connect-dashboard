import Link from "next/link";
import { ArrowForwardIcon, CalendarMonthIcon, ChatIcon, DescriptionIcon, ScheduleIcon, VideocamIcon } from "../icons";

import { dateParts } from "../dashboard/appointments-data";
import { Avatar, Card, Chip, StatCard, StatusChip, ViewAll } from "../dashboard/ui";
import { SITE } from "../site-url";
import { NEXT_APPOINTMENT, UPCOMING, modeLabel } from "./appointments-data";
import { BriefStatusChip } from "./briefs";
import { BRIEFS, CLIENT_CONVERSATIONS, findAdvocate } from "./client-data";

// Client dashboard home (screen 12): counts, recent activity and the next appointment, all from the client sample data.

const viewLink = "mt-1 inline-flex items-center gap-1 font-heading text-sm font-bold text-brand hover:underline";

export function ClientStatRow() {
  const unread = CLIENT_CONVERSATIONS.reduce((n, c) => n + c.unread, 0);
  const stats = [
    { label: "My Briefs", value: BRIEFS.length, href: "/client/briefs", icon: <DescriptionIcon size={30} />, tile: "bg-[#e2f3e9] text-brand" },
    { label: UPCOMING.length === 1 ? "Upcoming Appointment" : "Upcoming Appointments", value: UPCOMING.length, href: "/client/appointments", icon: <CalendarMonthIcon size={30} />, tile: "bg-[#e1edff] text-[#2563c9]" },
    { label: "Messages", value: unread, href: "/client/messages", icon: <ChatIcon size={30} />, tile: "bg-[#efe8ff] text-[#6d3fd1]" },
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

// Newest first: the next booked consultation, the latest brief, the last guide read.
// shortcut: guide reading history has no data source yet, so that row is fixed; add it with an activity API.
export function ClientRecentActivity() {
  const next = NEXT_APPOINTMENT;
  const adv = next && findAdvocate(next.advocateId);
  const brief = BRIEFS[0];
  const items = [
    ...(next && adv ? [{ key: "appointment", date: dateParts(next.date).long, text: <>Consultation scheduled with {adv.name} at {next.start}.</>, chip: <StatusChip status={next.status} /> }] : []),
    { key: "brief", date: brief.submitted.split(" · ")[0], text: <>Your legal brief ‘{brief.title}’ has been submitted.</>, chip: <BriefStatusChip status={brief.status} /> },
    {
      key: "guide",
      date: "Nov 28, 2025",
      text: <>Read: <Link href="/client/guides" className="text-brand hover:underline">Family Law in Pakistan – Key Things to Know</Link>.</>,
      chip: <Chip tone="green">Read</Chip>,
    },
  ];
  return (
    <Card icon={<ScheduleIcon size={26} />} title="Recent Activity" action={<ViewAll href="/client/notifications" />}>
      <ol className="px-5 pt-1 pb-4">
        {items.map((it, i) => (
          <li key={it.key} className="relative flex flex-wrap items-start gap-x-5 gap-y-1.5 pb-5 pl-7 last:pb-1">
            {i < items.length - 1 && <span aria-hidden className="absolute top-3 bottom-0 left-[5px] w-0.5 bg-brand/30" />}
            <span aria-hidden className="absolute top-1.5 left-0 size-3 rounded-full bg-brand" />
            <span className="w-[100px] shrink-0 text-[14px] text-body">{it.date}</span>
            <span className="min-w-[160px] flex-1 text-[14px] text-ink">{it.text}</span>
            {it.chip}
          </li>
        ))}
      </ol>
    </Card>
  );
}

export function ClientUpcomingAppointment() {
  const a = NEXT_APPOINTMENT;
  const adv = a && findAdvocate(a.advocateId);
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
      {!a || !adv ? (
        <div className="px-5 pt-1 pb-5 text-sm text-muted">
          You have no upcoming appointments.{" "}
          <a href={`${SITE}/book-consultation`} className="font-semibold text-brand hover:underline">Book a consultation</a>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-5 px-5 pt-2 pb-5">
          <Avatar name={adv.name} photo={adv.photo} size={112} />
          <div className="min-w-[180px] flex-1 space-y-1">
            <p className="font-heading text-xl font-bold text-navy">{adv.name}</p>
            <p className="text-[15px] text-ink">Advocate – {adv.city}</p>
            <p className="flex items-center gap-2 text-[14px] text-ink"><CalendarMonthIcon size={18} className="text-brand" /> {dateParts(a.date).long} at {a.start}</p>
            <p className="flex items-center gap-2 text-[14px] text-ink"><VideocamIcon size={18} className="text-brand" /> {modeLabel(a)}</p>
          </div>
          {a.mode === "Video Call" && (
            <Link href="/client/consultations" className="inline-flex items-center gap-1.5 rounded-full bg-brand px-5 py-2.5 font-heading text-sm font-bold whitespace-nowrap text-white hover:bg-brand-deep">
              Join Meeting <ArrowForwardIcon size={18} />
            </Link>
          )}
        </div>
      )}
    </Card>
  );
}
