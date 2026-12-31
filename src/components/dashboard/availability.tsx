"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { AvailabilityWindow } from "@/lib/api/practice";
import {
  AddIcon,
  BlockIcon,
  CalendarMonthIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DeleteIcon,
  EditIcon,
  ExpandMoreIcon,
  InfoIcon,
  PauseCircleIcon,
  RefreshIcon,
  RepeatIcon,
  ScheduleIcon,
  VisibilityIcon,
} from "../icons";
import { reach } from "../reach";
import { BREAKS, type Day, NO_BREAK, breakLabel, clock, dayProblem, fromWindows, hourOptions, toMin, toWindows } from "./availability-data";
import { type Month, WEEKDAYS, monthCells, monthLabel, weekday } from "./calendar-data";
import { saveAvailability } from "./practice-actions";
import { Card, TipsCard } from "./ui";

// Availability & Working Hours (screen 41, the one availability page; design-variants B1) and its Add / Edit Slot form
// (57), saved through GET/PUT /availability/me. The API keeps weekly windows only: a slot is a weekday and a time range
// that repeats every week, consultations are always 30 minutes and the client picks the meeting type when booking, so the
// mockup's date, duration, type, repeat and note fields have nothing to save and are left out.

type Option = string | { value: string; label: string };

export function Select({ label, value, onChange, options, icon, disabled }: { label: string; value: string; onChange?: (v: string) => void; options: Option[]; icon?: React.ReactNode; disabled?: boolean }) {
  return (
    <span className="relative flex min-w-0 items-center">
      {icon && <span className="pointer-events-none absolute left-3 text-brand">{icon}</span>}
      <select
        aria-label={label}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        className={`h-10 w-full min-w-0 appearance-none truncate rounded-lg border border-line bg-white pr-9 text-[13px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:bg-[#f2f5f3] disabled:text-muted ${icon ? "pl-10" : "pl-3"}`}
      >
        {options.map((o) => (typeof o === "string" ? <option key={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
      <ExpandMoreIcon size={20} className="pointer-events-none absolute right-2.5 text-ink" />
    </span>
  );
}

function Switch({ label, showLabel, checked, onChange, className = "" }: { label: string; showLabel?: boolean; checked: boolean; onChange: (on: boolean) => void; className?: string }) {
  return (
    <label className={`inline-flex cursor-pointer items-center gap-2.5 ${className}`}>
      <span className={showLabel ? "text-[13px] font-medium text-ink" : "sr-only"}>{label}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-full bg-[#cfd6d2] transition peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40 peer-disabled:cursor-not-allowed after:absolute after:top-1 after:left-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5"
      />
    </label>
  );
}

// One option of a single-choice group (slot, duration, type), as a native radio styled like the mockups' pills.
export function Choice({ name, checked, onSelect, dashed, children }: { name: string; checked: boolean; onSelect: () => void; dashed?: boolean; children: React.ReactNode }) {
  return (
    <label className="cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span
        className={`flex h-11 items-center justify-center gap-2 rounded-full border-[1.5px] px-3 text-center text-sm font-medium text-ink peer-checked:border-brand peer-checked:bg-brand peer-checked:font-semibold peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40 hover:border-brand ${dashed ? "border-dashed border-[#b9cfc2]" : "border-line"}`}
      >
        {checked && <CheckIcon size={18} />}
        {children}
      </span>
    </label>
  );
}

// Small month view (screens 41 and 45). `day` draws each day of the shown month; other months' days are greyed.
export function MiniCalendar({ months, month, onMonth, day }: { months: Month[]; month: number; onMonth: (i: number) => void; day: (iso: string, n: number) => React.ReactNode }) {
  const nav = "rounded-full p-1 text-ink hover:bg-mint disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous month" disabled={month === 0} onClick={() => onMonth(month - 1)} className={nav}><ChevronLeftIcon size={24} /></button>
        <p aria-live="polite" className="font-heading text-lg font-bold text-navy">{monthLabel(months[month])}</p>
        <button type="button" aria-label="Next month" disabled={month === months.length - 1} onClick={() => onMonth(month + 1)} className={nav}><ChevronRightIcon size={24} /></button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-y-1.5 text-center text-sm">
        {WEEKDAYS.map((d) => <span key={d} className="pb-1 font-medium text-ink">{d}</span>)}
        {monthCells(months[month]).map((c) => (
          <span key={c.iso} className="flex justify-center">
            {c.inMonth ? day(c.iso, c.day) : <span aria-hidden className="flex size-9 items-center justify-center text-muted/60">{c.day}</span>}
          </span>
        ))}
      </div>
    </div>
  );
}


function Legend({ items }: { items: [label: string, dot: string][] }) {
  return (
    <p className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-[13px] text-ink">
      {items.map(([l, dot]) => <span key={l} className="flex items-center gap-1.5"><span aria-hidden className={`size-2.5 rounded-full ${dot}`} /> {l}</span>)}
    </p>
  );
}

const link = "inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-1 font-heading text-[13px] font-bold text-brand hover:bg-mint-strong";

// ——— Availability & Working Hours (41) ———

const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const windowLabel = (w: AvailabilityWindow) => `${DAY_SHORT[w.dayOfWeek]} ${clock(toMin(w.start))} – ${clock(toMin(w.end))}`;
const slotHref = (w: AvailabilityWindow) => `/advocate/availability/slot?day=${w.dayOfWeek}&start=${w.start}&end=${w.end}`;

function SaveResult({ error, saved }: { error: string | null; saved: boolean }) {
  if (error) return <p role="alert" className="rounded-xl bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#c62828]">{error}</p>;
  return saved ? <p role="status" className="rounded-xl bg-mint px-3 py-2 text-sm font-medium text-brand">Saved.</p> : null;
}

// shortcut: unavailable dates have no backend (the API keeps weekly hours only), so Add Unavailable Date keeps data-pending;
// add date blocking with a date-exceptions API.
export function AvailabilityEditor({ windows, months, today }: { windows: AvailabilityWindow[]; months: Month[]; today: string }) {
  const [weekly, setWeekly] = useState(true);
  const [days, setDays] = useState<Day[]>(() => fromWindows(windows));
  const [month, setMonth] = useState(0);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const update = (i: number, patch: Partial<Day>) => {
    setDays(days.map((d, j) => (j === i ? { ...d, ...patch } : d)));
    setSaved(false);
  };
  // The calendar shows availability only (design-variants B8); appointments live on the Calendar page (54).
  const available = (iso: string) => weekly && iso >= today && days[(weekday(iso) + 6) % 7].on;
  const problems = days.map(dayProblem).filter(Boolean);
  const slots = weekly ? toWindows(days) : [];

  const save = () =>
    start(async () => {
      setError(null);
      const result = await reach(saveAvailability(slots));
      if ("error" in result) setError(result.error);
      setSaved(!("error" in result));
    });

  return (
    <>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
        <Card icon={<CalendarMonthIcon size={26} />} title="Weekly Schedule" action={<Switch label="Set Weekly Availability" showLabel checked={weekly} onChange={(on) => { setWeekly(on); setSaved(false); }} className="w-full justify-between sm:w-auto" />}>
          <fieldset disabled={!weekly} className="px-5 pb-3 disabled:opacity-60">
            <legend className="sr-only">Working hours by day</legend>
            <div className="@container">
              {/* Container queries on the card's width (it shares the row with the calendar on xl):
                  - narrow: name + switch, then start | end, then the break on its own row;
                  - from 560px: name + switch, then start | end | break in one row;
                  - from 780px: one line, name | switch | start | end | break.
                  A day that is off shows "Unavailable" instead of the dropdowns. */}
              {days.map((d, i) => (
                <div key={d.name} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2.5 border-b border-line py-3 last:border-0 @min-[780px]:grid-cols-[7rem_auto_1fr]">
                  <span className="font-heading text-[17px] font-semibold text-navy">{d.name}</span>
                  <span className="flex items-center gap-3">
                    {!d.on && <span className="text-[13px] text-body @min-[780px]:hidden">Unavailable</span>}
                    <Switch label={`Available on ${d.name}`} checked={d.on} onChange={(on) => update(i, { on })} />
                  </span>
                  {d.on && d.locked ? (
                    <p className="col-span-2 text-[13px] text-body @min-[780px]:col-span-1">
                      {d.locked.map((w) => `${clock(toMin(w.start))} – ${clock(toMin(w.end))}`).join(", ")}. Edit these slots below.
                    </p>
                  ) : d.on ? (
                    <div className="col-span-2 grid grid-cols-2 gap-2 @min-[560px]:grid-cols-[1fr_1fr_1.6fr] @min-[780px]:col-span-1">
                      <Select label={`${d.name} start time`} value={d.start} onChange={(start) => update(i, { start })} options={hourOptions([d.start])} />
                      <Select label={`${d.name} end time`} value={d.end} onChange={(end) => update(i, { end })} options={hourOptions([d.end])} />
                      <span className="col-span-2 @min-[560px]:col-span-1">
                        <Select
                          label={`${d.name} break`}
                          value={d.brk}
                          onChange={(brk) => update(i, { brk })}
                          icon={<PauseCircleIcon size={20} />}
                          options={[...new Set([NO_BREAK, ...BREAKS, d.brk])].map((b) => ({ value: b, label: breakLabel(b) }))}
                        />
                      </span>
                    </div>
                  ) : (
                    <span className="hidden text-[13px] text-body @min-[780px]:block">Unavailable</span>
                  )}
                  {dayProblem(d) && <p className="col-span-full text-[13px] font-medium text-[#c62828]">{dayProblem(d)}</p>}
                </div>
              ))}
            </div>
          </fieldset>
        </Card>

        <Card icon={<CalendarMonthIcon size={26} />} title="Calendar View">
          <div className="px-5 pt-2 pb-4">
            <MiniCalendar
              months={months}
              month={month}
              onMonth={setMonth}
              day={(iso, n) => (
                <span className={`flex size-9 items-center justify-center rounded-full ${available(iso) ? "bg-[#cfeedd] font-bold text-brand" : "bg-[#f0f2f1] text-muted"}`}>
                  {n}<span className="sr-only">{available(iso) ? ", available" : ", unavailable"}</span>
                </span>
              )}
            />
            <Legend items={[["Available", "bg-[#cfeedd]"], ["Unavailable", "bg-[#dde3e0]"]]} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 2xl:grid-cols-3">
        <Card icon={<ScheduleIcon size={26} />} title="Consultation Slots" action={<Link href="/advocate/availability/slot" className={link}><AddIcon size={16} /> Add Custom Slots</Link>}>
          {windows.length === 0 ? (
            <p className="px-5 pt-2 pb-5 text-sm text-muted">No saved slots yet.</p>
          ) : (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-2 px-5 pt-2 pb-5">
              {windows.map((w) => (
                <li key={`${w.dayOfWeek}-${w.start}`}>
                  <Link href={slotHref(w)} aria-label={`Edit ${windowLabel(w)}`} className="flex items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 text-[13px] text-ink hover:border-brand">
                    {windowLabel(w)} <EditIcon size={16} className="shrink-0 text-brand" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div id="unavailable-dates">
          <Card icon={<BlockIcon size={26} />} title="Unavailable Dates" action={<button type="button" data-pending="Blocking dates" className={link}><AddIcon size={16} /> Add Unavailable Date</button>}>
            <p className="px-5 pt-2 pb-5 text-sm text-muted">No unavailable dates.</p>
          </Card>
        </div>

        <TipsCard
          title="Quick Tips"
          tips={["Set your availability to receive more consultation requests.", "Each slot repeats every week; clients book 30-minute consultations inside it.", "Clients will only see your available slots."]}
        />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <p className="flex flex-1 items-center gap-3 rounded-2xl border border-line bg-[#eef7f1] px-5 py-4 text-[15px] text-ink">
          <InfoIcon size={24} className="shrink-0 text-brand" /> {weekly ? "Your schedule is visible to clients seeking a consultation with you." : "Weekly availability is off: saving removes all your slots, so clients can't book you."}
        </p>
        <button type="button" disabled={pending || problems.length > 0} onClick={save} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand px-8 py-4 font-heading text-lg font-bold text-white hover:bg-brand-deep disabled:opacity-60">
          <CheckIcon size={24} /> {pending ? "Saving…" : "Save Changes"}
        </button>
      </div>
      <SaveResult error={error} saved={saved} />
    </>
  );
}

// ——— Add / Edit Availability Slot (57) ———

const PRESETS = ["09:00-10:00", "10:00-11:00", "11:00-12:00", "14:00-15:00", "15:00-16:00", "16:00-17:00"];
const presetLabel = (p: string) => p.split("-").map((t) => clock(toMin(t))).join(" – ");

function Group({ id, icon, title, children }: { id: string; icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-[#f6faf7]">
      <h2 id={id} className="flex items-center gap-3 rounded-xl bg-[#eaf5ee] px-4 py-2.5 font-heading text-[16px] font-bold text-navy">
        <span className="text-brand">{icon}</span>
        <span>{title}</span>
      </h2>
      <div className="p-3">{children}</div>
    </div>
  );
}

// The form and its live preview. `editing` is the saved window being changed (from ?day=&start=&end=), or null to add one.
// Saving sends the whole week back with this window added or replaced. `children` goes under the preview in the right rail.
export function SlotForm({ windows, editing, children }: { windows: AvailabilityWindow[]; editing: AvailabilityWindow | null; children?: React.ReactNode }) {
  const initial = editing ?? { dayOfWeek: 0, start: "09:00", end: "10:00" };
  const [day, setDay] = useState(initial.dayOfWeek);
  const [slot, setSlot] = useState(() => (PRESETS.includes(`${initial.start}-${initial.end}`) ? `${initial.start}-${initial.end}` : "custom"));
  const [from, setFrom] = useState(initial.start);
  const [to, setTo] = useState(initial.end);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const custom = slot === "custom";
  const [start, end] = custom ? [from, to] : slot.split("-");
  const customError = toMin(end) <= toMin(start) ? "The end time must be after the start time." : toMin(end) - toMin(start) < 30 ? "A slot must be at least 30 minutes, one consultation." : "";
  const others = editing ? windows.filter((w) => !(w.dayOfWeek === editing.dayOfWeek && w.start === editing.start && w.end === editing.end)) : windows;
  const timeInput = "h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

  const submit = (next: AvailabilityWindow[]) =>
    startTransition(async () => {
      setError(null);
      const result = await reach(saveAvailability(next));
      if ("error" in result) setError(result.error);
      else router.push("/advocate/availability");
    });

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
      <section id="slot-form" aria-label="Availability slot" className="flex min-w-0 scroll-mt-24 flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft">
        <Group id="slot-day" icon={<CalendarMonthIcon size={24} />} title="Select Day">
          <div className="max-w-sm">
            <Select label="Select Day" value={String(day)} onChange={(v) => setDay(Number(v))} icon={<RepeatIcon size={20} />} options={["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((n, i) => ({ value: String(i), label: `Every ${n}` }))} />
          </div>
        </Group>

        <Group id="slot-time" icon={<ScheduleIcon size={24} />} title="Select Time Slot">
          <div role="radiogroup" aria-labelledby="slot-time" className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2.5">
            {PRESETS.map((p) => <Choice key={p} name="slot" checked={slot === p} onSelect={() => setSlot(p)}>{presetLabel(p)}</Choice>)}
            <Choice name="slot" dashed checked={custom} onSelect={() => setSlot("custom")}>{!custom && <AddIcon size={18} />} Custom Time</Choice>
          </div>
          {custom && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px] text-ink">
              <label className="flex items-center gap-2">From <input type="time" step={900} value={from} onChange={(e) => setFrom(e.target.value)} className={timeInput} /></label>
              <label className="flex items-center gap-2">To <input type="time" step={900} value={to} onChange={(e) => setTo(e.target.value)} className={timeInput} /></label>
            </div>
          )}
          {customError && <p className="mt-2 text-[13px] font-medium text-[#c62828]">{customError}</p>}
        </Group>

        {error && <p role="alert" className="rounded-xl bg-[#fdecec] px-3 py-2 text-sm font-medium text-[#c62828]">{error}</p>}
        <div className="mt-1 flex flex-wrap justify-between gap-3">
          {editing ? (
            <button type="button" disabled={pending} onClick={() => submit(others)} className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#e98b8b] px-7 py-2.5 font-heading text-[15px] font-bold text-[#c62828] hover:bg-[#fdf1f1] disabled:opacity-50">
              <DeleteIcon size={20} /> Delete Slot
            </button>
          ) : (
            <button type="button" onClick={() => { setDay(0); setSlot(PRESETS[0]); }} className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-brand px-7 py-2.5 font-heading text-[15px] font-bold text-brand hover:bg-mint">
              <RefreshIcon size={20} /> Reset
            </button>
          )}
          <button type="button" disabled={pending || !!customError} onClick={() => submit([...others, { dayOfWeek: day, start, end }])} className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-2.5 font-heading text-[15px] font-bold text-white hover:bg-brand-deep disabled:opacity-50">
            <CheckIcon size={20} /> {pending ? "Saving…" : "Save Availability Slot"}
          </button>
        </div>
      </section>

      <div className="flex flex-col gap-5">
        <Card icon={<VisibilityIcon size={26} />} title="Slot Preview">
          <div aria-live="polite" className="px-5 pt-3 pb-5">
            <div className="flex flex-wrap items-center gap-5">
              <p className="flex w-[110px] flex-col items-center leading-tight text-navy">
                <span className="font-heading text-sm font-bold text-brand">Every</span>
                <span className="font-heading text-3xl font-extrabold">{DAY_SHORT[day]}</span>
              </p>
              <div className="flex min-w-[180px] flex-1 flex-col items-center text-center sm:border-l sm:border-line sm:pl-5">
                <ScheduleIcon size={36} className="text-brand" />
                <p className="mt-1 font-heading text-lg font-bold text-navy">{clock(toMin(start))} – {clock(toMin(end))}</p>
                {!customError && <span className="mt-2 rounded-full bg-[#dff1e6] px-4 py-1 font-heading text-sm font-bold text-brand">{Math.floor((toMin(end) - toMin(start)) / 30)} × 30 min consultations</span>}
              </div>
            </div>
            <p className="mt-3 flex items-center gap-2 text-[13px] text-body"><RepeatIcon size={18} className="text-brand" /> Repeats weekly</p>
          </div>
        </Card>
        {children}
      </div>
    </div>
  );
}
