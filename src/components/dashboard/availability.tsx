"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AddIcon,
  BlockIcon,
  CalendarMonthIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  EditIcon,
  EditNoteIcon,
  EventIcon,
  ExpandMoreIcon,
  GroupsIcon,
  HourglassTopIcon,
  InfoIcon,
  PauseCircleIcon,
  RefreshIcon,
  RepeatIcon,
  ScheduleIcon,
  VideocamIcon,
  VisibilityIcon,
} from "../icons";
import { dateParts } from "./appointments-data";
import { BREAKS, type Day, HOURS, SLOTS, UNAVAILABLE, WEEK, clock, isOpen } from "./availability-data";
import { LAST_DAY, TODAY, WEEKDAYS, addDays, fmt, monthCells, monthLabel, MONTHS } from "./calendar-data";
import { Card, TipsCard } from "./ui";

// Availability & Working Hours (screen 41, the one availability page; design-variants B1) and its Add / Edit Slot form
// (57). Edits stay in the browser: nothing is saved until there is an availability API.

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
export function MiniCalendar({ month, onMonth, day }: { month: number; onMonth: (i: number) => void; day: (iso: string, n: number) => React.ReactNode }) {
  const nav = "rounded-full p-1 text-ink hover:bg-mint disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div>
      <div className="flex items-center justify-between">
        <button type="button" aria-label="Previous month" disabled={month === 0} onClick={() => onMonth(month - 1)} className={nav}><ChevronLeftIcon size={24} /></button>
        <p aria-live="polite" className="font-heading text-lg font-bold text-navy">{monthLabel(month)}</p>
        <button type="button" aria-label="Next month" disabled={month === MONTHS.length - 1} onClick={() => onMonth(month + 1)} className={nav}><ChevronRightIcon size={24} /></button>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-y-1.5 text-center text-sm">
        {WEEKDAYS.map((d) => <span key={d} className="pb-1 font-medium text-ink">{d}</span>)}
        {monthCells(month).map((c) => (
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

// shortcut: Save Changes has no backend yet (data-pending shows a notice); send the weekly hours and unavailable dates to the availability API.
export function AvailabilityEditor() {
  const [weekly, setWeekly] = useState(true);
  const [days, setDays] = useState<Day[]>(WEEK);
  const [off, setOff] = useState(UNAVAILABLE);
  const [month, setMonth] = useState(0);
  const [adding, setAdding] = useState(false);
  const update = (i: number, patch: Partial<Day>) => setDays(days.map((d, j) => (j === i ? { ...d, ...patch } : d)));
  // The calendar shows availability only (design-variants B8); appointments live on the Calendar page (54).
  const available = (iso: string) => weekly && isOpen(iso, days, off);

  return (
    <>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
        <Card icon={<CalendarMonthIcon size={26} />} title="Weekly Schedule" action={<Switch label="Set Weekly Availability" showLabel checked={weekly} onChange={setWeekly} className="w-full justify-between sm:w-auto" />}>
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
                  {d.on ? (
                    <div className="col-span-2 grid grid-cols-2 gap-2 @min-[560px]:grid-cols-[1fr_1fr_1.6fr] @min-[780px]:col-span-1">
                      <Select label={`${d.name} start time`} value={d.start} onChange={(start) => update(i, { start })} options={HOURS} />
                      <Select label={`${d.name} end time`} value={d.end} onChange={(end) => update(i, { end })} options={HOURS} />
                      <span className="col-span-2 @min-[560px]:col-span-1">
                        <Select label={`${d.name} break`} value={d.brk} onChange={(brk) => update(i, { brk })} icon={<PauseCircleIcon size={20} />} options={BREAKS.map((b) => ({ value: b, label: b === "No break" ? b : `Break: ${b}` }))} />
                      </span>
                    </div>
                  ) : (
                    <span className="hidden text-[13px] text-body @min-[780px]:block">Unavailable</span>
                  )}
                  {d.on && HOURS.indexOf(d.end) <= HOURS.indexOf(d.start) && (
                    <p className="col-span-full text-[13px] font-medium text-[#c62828]">{d.name}: the end time must be after the start time.</p>
                  )}
                </div>
              ))}
            </div>
          </fieldset>
        </Card>

        <Card icon={<CalendarMonthIcon size={26} />} title="Calendar View">
          <div className="px-5 pt-2 pb-4">
            <MiniCalendar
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
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-2 px-5 pt-2 pb-5">
            {SLOTS.map((s) => <li key={s} className="rounded-lg border border-line px-2 py-2 text-center text-[13px] text-ink">{s}</li>)}
          </ul>
        </Card>

        <div id="unavailable-dates">
          <Card icon={<BlockIcon size={26} />} title="Unavailable Dates" action={<button type="button" aria-expanded={adding} onClick={() => setAdding(!adding)} className={link}><AddIcon size={16} /> Add Unavailable Date</button>}>
            <div className="px-5 pt-2 pb-5">
              {adding && (
                <label className="mb-3 flex flex-wrap items-center gap-2 text-[13px] text-ink">
                  Date to block
                  <input
                    type="date"
                    min={TODAY}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v && !off.includes(v)) setOff([...off, v].sort());
                      if (v) setAdding(false);
                    }}
                    className="h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
                  />
                </label>
              )}
              {off.length === 0 ? (
                <p className="text-sm text-muted">No unavailable dates.</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {off.map((iso) => (
                    <li key={iso} className="inline-flex items-center gap-2 rounded-lg border border-line py-1.5 pr-1.5 pl-3 text-[13px] text-ink">
                      <EventIcon size={18} className="text-brand" />
                      {dateParts(iso).long}
                      <button type="button" aria-label={`Remove ${dateParts(iso).long}`} onClick={() => setOff(off.filter((x) => x !== iso))} className="rounded-full p-1 text-ink hover:bg-mint">
                        <CloseIcon size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>

        <TipsCard
          title="Quick Tips"
          tips={["Set your availability to receive more consultation requests.", "Mark unavailable dates for holidays or travel.", "Clients will only see your available slots."]}
        />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <p className="flex flex-1 items-center gap-3 rounded-2xl border border-line bg-[#eef7f1] px-5 py-4 text-[15px] text-ink">
          <InfoIcon size={24} className="shrink-0 text-brand" /> Your schedule is visible to clients seeking a consultation with you.
        </p>
        <button type="button" data-pending="Saving availability" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand px-8 py-4 font-heading text-lg font-bold text-white hover:bg-brand-deep">
          <CheckIcon size={24} /> Save Changes
        </button>
      </div>
    </>
  );
}

// ——— Add / Edit Availability Slot (57) ———

type Mode = "In-Person" | "Video Call";
const DEFAULT = { date: TODAY, slot: SLOTS[0], from: "09:00", to: "10:00", minutes: 30, mode: "In-Person" as Mode, repeat: "none", note: "" };
const DATES: string[] = [];
for (let d = TODAY; d <= LAST_DAY; d = addDays(d, 1)) DATES.push(d);
const toMin = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

function Group({ id, icon, title, optional, children }: { id: string; icon: React.ReactNode; title: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-[#f6faf7]">
      <h2 id={id} className="flex items-center gap-3 rounded-xl bg-[#eaf5ee] px-4 py-2.5 font-heading text-[16px] font-bold text-navy">
        <span className="text-brand">{icon}</span>
        <span>{title} {optional && <span className="font-normal text-body">(Optional)</span>}</span>
      </h2>
      <div className="p-3">{children}</div>
    </div>
  );
}

// The form and its live preview. `children` goes under the preview in the right rail.
// shortcut: Save Availability Slot has no backend yet (data-pending shows a notice); post the slot to the availability API, then return to /advocate/availability.
export function SlotForm({ children }: { children?: React.ReactNode }) {
  const [f, setF] = useState(DEFAULT);
  const set = (patch: Partial<typeof DEFAULT>) => setF({ ...f, ...patch });
  const custom = f.slot === "custom";
  const time = custom ? `${clock(toMin(f.from))} – ${clock(toMin(f.to))}` : f.slot;
  const customError = !custom ? "" : toMin(f.to) <= toMin(f.from) ? "The end time must be after the start time." : toMin(f.to) - toMin(f.from) < f.minutes ? "The slot is shorter than the consultation duration." : "";
  const day = fmt(f.date, { weekday: "long" });
  const repeats = [
    { value: "none", label: "Does Not Repeat" },
    { value: "daily", label: "Daily" },
    { value: "weekly", label: `Weekly on ${day}` },
    { value: "weekdays", label: "Every weekday (Mon – Fri)" },
  ];
  const timeInput = "h-10 rounded-lg border border-line px-3 text-[13px] outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
      <section id="slot-form" aria-label="Availability slot" className="flex min-w-0 scroll-mt-24 flex-col gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft">
        <Group id="slot-date" icon={<CalendarMonthIcon size={24} />} title="Select Date">
          <div className="max-w-sm">
            <Select label="Select Date" value={f.date} onChange={(date) => set({ date })} icon={<EventIcon size={20} />} options={DATES.map((d) => ({ value: d, label: `${dateParts(d).long} (${fmt(d, { weekday: "long" })})` }))} />
          </div>
        </Group>

        <Group id="slot-time" icon={<ScheduleIcon size={24} />} title="Select Time Slot">
          <div role="radiogroup" aria-labelledby="slot-time" className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-2.5">
            {SLOTS.map((s) => <Choice key={s} name="slot" checked={f.slot === s} onSelect={() => set({ slot: s })}>{s}</Choice>)}
            <Choice name="slot" dashed checked={custom} onSelect={() => set({ slot: "custom" })}>{!custom && <AddIcon size={18} />} Custom Time</Choice>
          </div>
          {custom && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px] text-ink">
              <label className="flex items-center gap-2">From <input type="time" step={900} value={f.from} onChange={(e) => set({ from: e.target.value })} className={timeInput} /></label>
              <label className="flex items-center gap-2">To <input type="time" step={900} value={f.to} onChange={(e) => set({ to: e.target.value })} className={timeInput} /></label>
              {customError && <p className="w-full font-medium text-[#c62828]">{customError}</p>}
            </div>
          )}
        </Group>

        <Group id="slot-duration" icon={<HourglassTopIcon size={24} />} title="Consultation Duration">
          <div role="radiogroup" aria-labelledby="slot-duration" className="grid grid-cols-[repeat(auto-fit,minmax(100px,1fr))] gap-2.5">
            {[15, 30, 45, 60].map((m) => <Choice key={m} name="duration" checked={f.minutes === m} onSelect={() => set({ minutes: m })}>{m} min</Choice>)}
          </div>
        </Group>

        <Group id="slot-type" icon={<VideocamIcon size={24} />} title="Consultation Type">
          <div role="radiogroup" aria-labelledby="slot-type" className="grid max-w-md grid-cols-[repeat(auto-fit,minmax(140px,1fr))] gap-2.5">
            <Choice name="mode" checked={f.mode === "In-Person"} onSelect={() => set({ mode: "In-Person" })}><GroupsIcon size={20} /> In-Person</Choice>
            <Choice name="mode" checked={f.mode === "Video Call"} onSelect={() => set({ mode: "Video Call" })}><VideocamIcon size={20} /> Video Call</Choice>
          </div>
        </Group>

        <Group id="slot-repeat" icon={<RepeatIcon size={24} />} title="Repeat This Slot" optional>
          <Select label="Repeat This Slot" value={f.repeat} onChange={(repeat) => set({ repeat })} options={repeats} />
        </Group>

        <Group id="slot-note" icon={<EditNoteIcon size={24} />} title="Additional Note" optional>
          <div className="relative">
            <textarea
              aria-labelledby="slot-note"
              rows={3}
              maxLength={200}
              value={f.note}
              onChange={(e) => set({ note: e.target.value })}
              placeholder="Add any note for this time slot..."
              className="w-full resize-y rounded-xl border border-line bg-white px-4 py-3 pb-7 text-[14px] text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20"
            />
            <span className="pointer-events-none absolute right-3 bottom-3 text-[12px] text-body">{f.note.length} / 200</span>
          </div>
        </Group>

        <div className="mt-1 flex flex-wrap justify-between gap-3">
          <button type="button" onClick={() => setF(DEFAULT)} className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-brand px-7 py-2.5 font-heading text-[15px] font-bold text-brand hover:bg-mint">
            <RefreshIcon size={20} /> Reset
          </button>
          <button type="button" data-pending="Saving availability slots" disabled={!!customError} className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-2.5 font-heading text-[15px] font-bold text-white hover:bg-brand-deep disabled:opacity-50">
            <CheckIcon size={20} /> Save Availability Slot
          </button>
        </div>
      </section>

      <div className="flex flex-col gap-5">
        <Card icon={<VisibilityIcon size={26} />} title="Slot Preview">
          <div aria-live="polite" className="px-5 pt-3 pb-5">
            <div className="flex flex-wrap items-center gap-5">
              <p className="flex w-[110px] flex-col items-center leading-tight text-navy">
                <span className="font-heading text-xl font-bold text-brand">{fmt(f.date, { weekday: "short" })}</span>
                <span className="font-heading text-5xl font-extrabold">{fmt(f.date, { day: "numeric" })}</span>
                <span>{fmt(f.date, { month: "short" })}, {fmt(f.date, { year: "numeric" })}</span>
              </p>
              <div className="flex min-w-[180px] flex-1 flex-col items-center text-center sm:border-l sm:border-line sm:pl-5">
                <ScheduleIcon size={36} className="text-brand" />
                <p className="mt-1 font-heading text-lg font-bold text-navy">{time}</p>
                <span className="mt-2 rounded-full bg-[#dff1e6] px-4 py-1 font-heading text-sm font-bold text-brand">{f.minutes} min</span>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[15px] text-ink">
                {f.mode === "In-Person" ? <GroupsIcon size={24} className="text-brand" /> : <VideocamIcon size={24} className="text-brand" />} {f.mode}
              </span>
              <a href="#slot-form" className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-brand px-4 py-1.5 font-heading text-sm font-bold text-brand hover:bg-mint">
                <EditIcon size={18} /> Edit
              </a>
            </div>
            {f.repeat !== "none" && (
              <p className="mt-3 flex items-center gap-2 text-[13px] text-body"><RepeatIcon size={18} className="text-brand" /> {repeats.find((r) => r.value === f.repeat)?.label}</p>
            )}
          </div>
        </Card>
        {children}
      </div>
    </div>
  );
}
