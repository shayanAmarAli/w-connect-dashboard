"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AddIcon,
  ArrowForwardIcon,
  BarChartIcon,
  BlockIcon,
  CalendarMonthIcon,
  CalendarViewMonthIcon,
  CalendarViewWeekIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExpandMoreIcon,
  FolderIcon,
  GroupsIcon,
  LocationOnIcon,
  PersonIcon,
  ScheduleIcon,
  VideocamIcon,
  ViewDayIcon,
} from "../icons";
import { type CalendarEvent, type EventKind, type Month, WEEKDAYS, addDays, fmt, longDay, monthCells, monthEnd, monthLabel, monthOf, monthStart, weekday } from "./calendar-data";
import { ConsultationChip } from "./consultation-status";
import { Card, QuickActions, ViewAll } from "./ui";

// Advocate Calendar & Schedule (screen 54), the only full calendar (design-variants B8): consultations and the matters'
// next hearings from the API, over the months the page passes in. The legend's colours are used throughout; the mockup's
// grid contradicts its own legend (an orange court date, a green consultation).
// shortcut: personal events have no backend, so none are shown and Add New Event keeps data-pending; add them with a
// calendar API.
const KIND: Record<EventKind, { label: string; plural: string; dot: string; chip: string }> = {
  consultation: { label: "Consultation", plural: "Consultations", dot: "bg-[#2f7de1]", chip: "bg-[#e4efff] text-[#2563c9]" },
  court: { label: "Court Date", plural: "Court Dates", dot: "bg-[#14894a]", chip: "bg-[#e3f4ea] text-[#137a46]" },
  personal: { label: "Personal", plural: "Personal", dot: "bg-[#f08a00]", chip: "bg-[#ffead6] text-[#c25e00]" },
};

const VIEWS = [
  { key: "month", label: "Month", icon: <CalendarViewMonthIcon size={22} /> },
  { key: "week", label: "Week", icon: <CalendarViewWeekIcon size={22} /> },
  { key: "day", label: "Day", icon: <ViewDayIcon size={22} /> },
] as const;
type View = (typeof VIEWS)[number]["key"];

const longDate = (iso: string) => fmt(iso, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
const Dot = ({ kind }: { kind: EventKind }) => <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${KIND[kind].dot}`} />;

export function CalendarSchedule({ events, today, months }: { events: CalendarEvent[]; today: string; months: Month[] }) {
  const [view, setView] = useState<View>("month");
  const [month, setMonth] = useState(monthOf(today, months));
  const [selected, setSelected] = useState(today);
  const FIRST_DAY = monthStart(months[0]);
  const LAST_DAY = monthEnd(months[months.length - 1]);
  const eventsOn = (iso: string) => events.filter((e) => e.date === iso);

  const select = (iso: string) => {
    const d = iso < FIRST_DAY ? FIRST_DAY : iso > LAST_DAY ? LAST_DAY : iso;
    setSelected(d);
    setMonth(monthOf(d, months));
  };
  const showMonth = (i: number) => {
    setMonth(i);
    setSelected(monthStart(months[i]));
  };
  const step = (dir: 1 | -1) => (view === "month" ? showMonth(month + dir) : select(addDays(selected, dir * (view === "week" ? 7 : 1))));
  const atStart = view === "month" ? month === 0 : selected === FIRST_DAY;
  const atEnd = view === "month" ? month === months.length - 1 : selected === LAST_DAY;
  const navBtn = "rounded-full p-1.5 text-ink hover:bg-mint disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Calendar view" className="flex rounded-full border border-line bg-white p-1 shadow-soft">
          {VIEWS.map((v) => (
            <button
              key={v.key}
              type="button"
              aria-pressed={view === v.key}
              onClick={() => setView(v.key)}
              className={`inline-flex items-center gap-2 rounded-full px-3 py-2 font-heading text-[15px] font-bold sm:px-4 ${view === v.key ? "bg-brand text-white" : "text-navy hover:text-brand"}`}
            >
              <span className="hidden sm:inline-flex">{v.icon}</span> {v.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 rounded-full border border-line bg-white p-1 shadow-soft">
          <button type="button" aria-label={`Previous ${view}`} disabled={atStart} onClick={() => step(-1)} className={navBtn}><ChevronLeftIcon size={22} /></button>
          <span className="relative flex items-center">
            <select aria-label="Month" value={month} onChange={(e) => showMonth(Number(e.target.value))} className="appearance-none bg-transparent py-1 pr-7 pl-2 font-heading text-[15px] font-semibold text-navy outline-none focus-visible:ring-2 focus-visible:ring-brand/30">
              {months.map((m, i) => <option key={i} value={i}>{monthLabel(m)}</option>)}
            </select>
            <ExpandMoreIcon size={18} className="pointer-events-none absolute right-1 text-ink" />
          </span>
          <button type="button" aria-label={`Next ${view}`} disabled={atEnd} onClick={() => step(1)} className={navBtn}><ChevronRightIcon size={22} /></button>
        </div>
        <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink xl:ml-auto">
          {(Object.keys(KIND) as EventKind[]).map((k) => <span key={k} className="flex items-center gap-2"><Dot kind={k} /> {KIND[k].label}</span>)}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
        <div className="min-w-0">
          {view === "month" && <MonthGrid month={months[month]} selected={selected} onSelect={select} eventsOn={eventsOn} />}
          {view === "week" && <WeekList selected={selected} onSelect={select} eventsOn={eventsOn} first={FIRST_DAY} last={LAST_DAY} />}
          {view === "day" && (
            <section aria-label={longDate(selected)} className="rounded-2xl border border-line bg-white px-5 py-2 shadow-soft">
              <h2 className="border-b border-line py-3 font-heading text-lg font-bold text-navy">{longDate(selected)}</h2>
              <EventList events={eventsOn(selected)} />
            </section>
          )}
        </div>
        <DayPanel selected={selected} onSelect={select} events={eventsOn(selected)} first={FIRST_DAY} last={LAST_DAY} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
        <Summary month={months[month]} events={events} />
        {/* Export Calendar from the mockup is left out: it needs a calendar export (ICS) endpoint. */}
        <QuickActions
          items={[
            { label: "Set Availability", href: "/advocate/availability", icon: <CalendarMonthIcon size={24} /> },
            { label: "Block Time", href: "/advocate/availability#unavailable-dates", icon: <BlockIcon size={24} /> },
          ]}
        />
        <UpcomingActivity events={events} today={today} />
      </div>
    </>
  );
}

type EventsOn = (iso: string) => CalendarEvent[];

function MonthGrid({ month, selected, onSelect, eventsOn }: { month: Month; selected: string; onSelect: (iso: string) => void; eventsOn: EventsOn }) {
  return (
    <section aria-label={monthLabel(month)} className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <div className="grid grid-cols-7 bg-[#eaf5ee] text-center text-sm font-semibold text-navy">
        {WEEKDAYS.map((d) => <span key={d} className="py-2.5">{d}</span>)}
      </div>
      <div className="grid grid-cols-7">
        {monthCells(month).map((c, i) => {
          const cell = "min-h-16 border-t border-r border-line p-1 text-center nth-[7n]:border-r-0 md:min-h-[92px] md:p-1.5";
          if (!c.inMonth) return <span key={c.iso} aria-hidden className={`${cell} pt-2 text-muted/60 md:pt-2.5`}>{c.day}</span>;
          const ev = eventsOn(c.iso);
          const active = c.iso === selected;
          return (
            <button
              key={c.iso}
              type="button"
              aria-pressed={active}
              aria-label={`${longDate(c.iso)}${ev.length ? `, ${ev.length} event${ev.length > 1 ? "s" : ""}` : ""}`}
              onClick={() => onSelect(c.iso)}
              className={`${cell} flex flex-col items-center gap-1 ${active ? "bg-brand text-white" : "text-navy hover:bg-mint"}`}
            >
              <span className="font-heading text-[17px] font-bold">{c.day}</span>
              {/* Phones get dots; wider screens get labelled chips. */}
              <span className="flex flex-wrap justify-center gap-1 md:hidden">{ev.map((e) => <Dot key={e.id} kind={e.kind} />)}</span>
              <span className="hidden w-full flex-col gap-1 md:flex">
                {ev.slice(0, 2).map((e) => (
                  <span key={e.id} className={`group/chip relative flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12px] font-medium ${KIND[e.kind].chip}`}>
                    <Dot kind={e.kind} /> <span className="min-w-0 truncate">{e.kind === "personal" ? e.title : KIND[e.kind].label}</span>
                    {/* Full text on hover. It opens towards the middle of the grid (rightwards from Sun–Tue, leftwards from
                        Thu–Sat, centred on Wed) and wraps at 220px, so the card's rounded edge never clips it. Visual only: the
                        cell's aria-label already names the day and its events. */}
                    <span aria-hidden className={`pointer-events-none absolute bottom-full z-20 mb-1.5 hidden w-max max-w-[220px] rounded-lg bg-navy px-2.5 py-1.5 text-left text-[12px] font-medium text-white shadow-card group-hover/chip:block ${i % 7 < 3 ? "left-0" : i % 7 > 3 ? "right-0" : "left-1/2 -translate-x-1/2"}`}>
                      {e.label}
                      {e.start && ` · ${e.start}`}
                    </span>
                  </span>
                ))}
                {ev.length > 2 && <span className="text-[12px]">+{ev.length - 2} more</span>}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

// The selected day's week, Sunday to Saturday.
function WeekList({ selected, onSelect, eventsOn, first, last }: { selected: string; onSelect: (iso: string) => void; eventsOn: EventsOn; first: string; last: string }) {
  const start = addDays(selected, -weekday(selected));
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return (
    <section aria-label={`Week of ${longDay(start)}`} className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
      <ul>
        {days.map((iso) => {
          const d = { weekday: fmt(iso, { weekday: "short" }), day: fmt(iso, { day: "numeric" }), month: fmt(iso, { month: "short" }) };
          const ev = eventsOn(iso);
          const out = iso < first || iso > last;
          return (
            <li key={iso} className="border-b border-line last:border-0">
              <button
                type="button"
                aria-pressed={iso === selected}
                disabled={out}
                onClick={() => onSelect(iso)}
                className={`flex w-full flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-left disabled:opacity-50 ${iso === selected ? "bg-mint" : "hover:bg-[#f7faf8]"}`}
              >
                <span className="flex w-[64px] shrink-0 flex-col items-center rounded-xl bg-[#eef7f1] py-1.5 leading-tight text-navy">
                  <span className="text-sm font-semibold">{d.weekday}</span>
                  <span className="font-heading text-xl font-extrabold">{d.day}</span>
                  <span className="text-[12px]">{d.month}</span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                  {ev.length === 0 ? (
                    <span className="text-sm text-muted">No events</span>
                  ) : (
                    ev.map((e) => (
                      <span key={e.id} className="flex flex-wrap items-center gap-x-2 text-[14px] text-ink">
                        <Dot kind={e.kind} />
                        <span className="font-semibold text-navy">{e.title}</span>
                        <span className="text-body">{e.start ?? "All day"}{e.who && ` · ${e.who}`}</span>
                      </span>
                    ))
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function EventList({ events }: { events: CalendarEvent[] }) {
  if (events.length === 0) return <p className="py-8 text-center text-sm text-muted">No events on this day.</p>;
  const row = "flex items-center gap-2.5";
  return (
    <ul>
      {events.map((e) => (
        <li key={e.id} className="border-b border-line py-4 last:border-0">
          <p className="flex flex-wrap items-center gap-2.5 font-heading text-[16px] font-bold text-navy">
            <Dot kind={e.kind} /> {e.title} {e.status && e.status !== "confirmed" && <ConsultationChip status={e.status} />}
          </p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3 text-[15px] text-ink">
            <div className="space-y-1.5">
              {e.time && <p className={row}><ScheduleIcon size={20} className="shrink-0 text-brand" /> {e.time}</p>}
              {e.who && <p className={row}><PersonIcon size={20} className="shrink-0 text-brand" /> {e.who}</p>}
              {e.caseTitle && <p className={row}><FolderIcon size={20} className="shrink-0 text-brand" /> {e.caseTitle}</p>}
              {e.mode && <p className={row}>{e.mode === "In-Person" ? <GroupsIcon size={20} className="shrink-0 text-brand" /> : <VideocamIcon size={20} className="shrink-0 text-brand" />} {e.mode}</p>}
              {e.where && <p className={row}><LocationOnIcon size={20} className="shrink-0 text-brand" /> {e.where}</p>}
            </div>
            {e.href && (
              <Link href={e.href} className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold whitespace-nowrap text-brand hover:bg-mint">
                View Details <ArrowForwardIcon size={18} />
              </Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

// shortcut: Add New Event has no backend yet (data-pending shows a notice); open an event form and save it through the calendar API.
function DayPanel({ selected, onSelect, events, first, last }: { selected: string; onSelect: (iso: string) => void; events: CalendarEvent[]; first: string; last: string }) {
  const btn = "rounded-full border border-line bg-white p-1 text-ink hover:bg-mint disabled:opacity-30";
  return (
    <Card
      icon={<CalendarMonthIcon size={26} />}
      title={`${longDay(selected)} (${fmt(selected, { weekday: "long" })})`}
      action={
        <span className="flex gap-1.5">
          <button type="button" aria-label="Previous day" disabled={selected === first} onClick={() => onSelect(addDays(selected, -1))} className={btn}><ChevronLeftIcon size={20} /></button>
          <button type="button" aria-label="Next day" disabled={selected === last} onClick={() => onSelect(addDays(selected, 1))} className={btn}><ChevronRightIcon size={20} /></button>
        </span>
      }
    >
      <div aria-live="polite" className="px-5">
        <EventList events={events} />
      </div>
      <div className="px-5 pb-5">
        <button type="button" data-pending="Adding events" className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep">
          <AddIcon size={22} /> Add New Event
        </button>
      </div>
    </Card>
  );
}

function Summary({ month, events }: { month: Month; events: CalendarEvent[] }) {
  const prefix = monthStart(month).slice(0, 7);
  const inMonth = events.filter((e) => e.date.startsWith(prefix));
  return (
    <Card icon={<BarChartIcon size={26} />} title="Schedule Summary" action={<span className="text-sm text-body">{monthLabel(month)}</span>}>
      <dl className="grid grid-cols-3 divide-x divide-line px-3 pt-2 pb-5 text-center">
        {(Object.keys(KIND) as EventKind[]).map((k) => (
          <div key={k} className="flex flex-col-reverse items-center gap-1 px-1">
            <dt className="flex items-center gap-1.5 text-[13px] text-ink"><Dot kind={k} /> {KIND[k].plural}</dt>
            <dd className="font-heading text-2xl font-extrabold text-navy">{inMonth.filter((e) => e.kind === k).length}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

function UpcomingActivity({ events, today }: { events: CalendarEvent[]; today: string }) {
  const next = events.filter((e) => e.date >= today).slice(0, 3);
  return (
    <Card icon={<ScheduleIcon size={26} />} title="Upcoming Activity" action={<ViewAll href="/advocate/appointments" />}>
      {next.length === 0 && <p className="px-5 pb-5 text-sm text-muted">Nothing scheduled.</p>}
      <ul className="px-5 pb-3">
        {next.map((e) => (
          <li key={e.id} className="flex gap-3 border-b border-line py-2.5 text-[14px] last:border-0">
            <span className="mt-1.5"><Dot kind={e.kind} /></span>
            <span>
              <span className="block text-ink">{longDay(e.date)}{e.start && ` • ${e.start}`}</span>
              <span className="block text-body">{e.label}</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
