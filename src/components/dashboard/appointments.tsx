import Link from "next/link";
import {
  ArrowForwardIcon,
  BoltIcon,
  CalendarMonthIcon,
  CallIcon,
  ChatIcon,
  CheckIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  DescriptionIcon,
  FolderIcon,
  LockIcon,
  MailIcon,
  MonitorHeartIcon,
  PauseCircleIcon,
  PersonIcon,
  SaveIcon,
  ScheduleIcon,
  VideocamIcon,
} from "../icons";
import { APPOINTMENTS, type Appointment, dateParts, isUpcoming } from "./appointments-data";
import { findCase } from "./sample-data";
import { Avatar, Card, StatCard, ViewAll } from "./ui";

// Appointments (screen 35) and Appointment Details (42) parts. Actions that need a backend (join a call, reschedule,
// cancel, save a note) carry data-pending, so a click explains they are not connected yet.

export function AppointmentStats() {
  const count = (f: (a: Appointment) => boolean) => APPOINTMENTS.filter(f).length;
  const stats = [
    { label: "Total Appointments", value: APPOINTMENTS.length, icon: <CalendarMonthIcon size={30} />, tile: "bg-[#e2f3e9] text-brand" },
    { label: "Upcoming", value: count(isUpcoming), icon: <ScheduleIcon size={30} />, tile: "bg-[#e1edff] text-[#2563c9]" },
    { label: "Completed", value: count((a) => a.status === "Completed"), icon: <CheckCircleIcon size={30} />, tile: "bg-[#e2f3e9] text-[#137a46]" },
    { label: "Cancelled", value: count((a) => a.status === "Cancelled"), icon: <PauseCircleIcon size={30} />, tile: "bg-[#fff1df] text-[#f08a00]" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {stats.map((s) => (
        <StatCard key={s.label} icon={s.icon} tile={s.tile} label={s.label} value={s.value} />
      ))}
    </div>
  );
}

const ACTIVITY = [
  { when: "Dec 15, 2025 – 11:20 AM", text: "New appointment request from Usman Ali", status: "Pending", dot: "bg-[#f08a00]", color: "text-[#d97800]" },
  { when: "Dec 14, 2025 – 03:45 PM", text: "Appointment completed with Sara Ahmed", status: "Completed", dot: "bg-[#14894a]", color: "text-[#137a46]" },
  { when: "Dec 12, 2025 – 02:10 PM", text: "Client rescheduled appointment", status: "Rescheduled", dot: "bg-[#2563c9]", color: "text-[#2563c9]" },
];

export function RecentActivity() {
  return (
    <Card icon={<MonitorHeartIcon size={26} />} title="Recent Activity" action={<ViewAll href="/advocate/notifications" />}>
      <ul className="px-5 pb-2">
        {ACTIVITY.map((a) => (
          <li key={a.when} className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line py-3 text-[14px] last:border-0">
            <span className="flex w-[190px] items-center gap-3 text-ink">
              <span aria-hidden className="size-2.5 rounded-full bg-brand" />
              {a.when}
            </span>
            <span className="min-w-0 flex-1 text-ink">{a.text}</span>
            <span className={`flex items-center gap-1.5 text-[13px] font-semibold ${a.color}`}>
              <span aria-hidden className={`size-2 rounded-full ${a.dot}`} />
              {a.status}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// December 2025 month view. Days with a confirmed appointment are Booked, days with an unanswered request are Pending.
// shortcut: fixed to the sample month and the arrows are not wired; drive it from the appointments API with month state.
export function MySchedule() {
  const booked = new Set(APPOINTMENTS.filter((a) => a.status === "Confirmed").map((a) => Number(a.date.slice(8))));
  const pending = new Set(APPOINTMENTS.filter((a) => a.status === "Pending").map((a) => Number(a.date.slice(8))));
  const firstWeekday = new Date(Date.UTC(2025, 11, 1)).getUTCDay(); // 0 = Sunday
  const cells: (number | null)[] = [...Array(firstWeekday).fill(null), ...Array.from({ length: 31 }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  return (
    <Card icon={<CalendarMonthIcon size={26} />} title="My Schedule" action={<Link href="/advocate/calendar" className="inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline">View Full Calendar <ArrowForwardIcon size={18} /></Link>}>
      <div className="px-5 pt-2 pb-4">
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Previous month" className="rounded-full p-1 text-ink hover:bg-mint"><ChevronLeftIcon size={22} /></button>
          <p className="font-heading text-lg font-bold text-navy">December 2025</p>
          <button type="button" aria-label="Next month" className="rounded-full p-1 text-ink hover:bg-mint"><ChevronRightIcon size={22} /></button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-y-1.5 text-center text-sm">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span key={d} className="pb-1 font-medium text-ink">{d}</span>)}
          {cells.map((day, i) => (
            <span key={i} className="flex justify-center">
              {day && (
                <span
                  className={`flex size-9 items-center justify-center rounded-full ${booked.has(day) ? "bg-brand font-bold text-white" : pending.has(day) ? "bg-[#cfeedd] font-bold text-brand" : "text-ink"}`}
                  aria-label={booked.has(day) ? `December ${day}, booked` : pending.has(day) ? `December ${day}, pending request` : undefined}
                >
                  {day}
                </span>
              )}
            </span>
          ))}
        </div>
        <p className="mt-3 flex justify-center gap-5 text-[13px] text-ink">
          <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-brand" /> Booked</span>
          <span className="flex items-center gap-1.5"><span aria-hidden className="size-2.5 rounded-full bg-[#cfeedd]" /> Pending</span>
        </p>
      </div>
    </Card>
  );
}

// ——— Appointment Details (42) ———

export function AppointmentOverview({ a }: { a: Appointment }) {
  const d = dateParts(a.date);
  const c = a.caseId ? findCase(a.caseId) : undefined;
  return (
    <Card icon={<CalendarMonthIcon size={26} />} title="Appointment Overview">
      <div className="flex flex-wrap items-stretch gap-5 px-5 pt-2 pb-5">
        <span className="flex w-[112px] flex-col items-center justify-center rounded-2xl bg-[#eef7f1] py-3 leading-none text-navy">
          <span className="font-heading text-xl font-bold">{d.month}</span>
          <span className="my-1 font-heading text-5xl font-extrabold">{d.day}</span>
          <span className="text-lg">{d.weekday}</span>
        </span>
        <div className="flex min-w-[240px] flex-1 flex-col justify-center gap-4">
          <div className="flex flex-wrap gap-x-8 gap-y-3 border-b border-line pb-4">
            <p className="flex items-start gap-3">
              <ScheduleIcon size={26} className="mt-0.5 text-brand" />
              <span>
                <span className="block font-heading text-lg font-bold text-navy">{a.start} – {a.end}</span>
                <span className="text-sm text-body">({a.minutes} Minutes)</span>
              </span>
            </p>
            <p className="flex items-start gap-3">
              <VideocamIcon size={26} className="mt-0.5 text-brand" />
              <span>
                <span className="block font-heading text-lg font-bold text-navy">{a.mode === "Video Call" ? "Online Consultation" : "In-Person Consultation"}</span>
                <span className="text-sm text-body">({a.mode})</span>
              </span>
            </p>
          </div>
          <p className="flex items-start gap-3">
            <FolderIcon size={26} className="mt-0.5 text-brand" />
            <span>
              <span className="block font-heading text-lg font-bold text-navy">{c?.title ?? `${a.area} consultation`}</span>
              <span className="text-sm text-body">{c ? `Case ${c.ref}` : "No case opened yet"}</span>
            </span>
          </p>
        </div>
      </div>
    </Card>
  );
}

export function ClientInformation({ a }: { a: Appointment }) {
  return (
    <Card icon={<PersonIcon size={26} />} title="Client Information">
      <div className="flex items-center gap-5 px-5 pt-2 pb-5">
        <Avatar name={a.client.name} photo={a.client.photo} size={112} />
        <div className="min-w-0 space-y-1 text-[14px]">
          <p className="flex items-center gap-1.5 font-heading text-lg font-bold text-navy">
            {a.client.name} <CheckCircleIcon size={20} className="text-[#14894a]" />
          </p>
          <p className="text-body">Client ID: {a.client.clientId}</p>
          <p className="flex items-center gap-2 text-ink"><CallIcon size={17} className="text-brand" /> {a.client.phone}</p>
          <p className="flex items-center gap-2 break-all text-ink"><MailIcon size={17} className="shrink-0 text-brand" /> {a.client.email}</p>
        </div>
      </div>
    </Card>
  );
}

export function CaseDetails({ a }: { a: Appointment }) {
  const c = a.caseId ? findCase(a.caseId) : undefined;
  return (
    <Card icon={<FolderIcon size={26} />} title="Case Details">
      {c ? (
        <div className="px-5 pt-2 pb-5 text-[15px]">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5">
            <dt className="font-semibold text-ink">Case Type:</dt>
            <dd className="text-ink">{c.type}</dd>
            <dt className="font-semibold text-ink">Court:</dt>
            <dd className="text-ink">{c.court}</dd>
            <dt className="font-semibold text-ink">Next Hearing:</dt>
            <dd className="text-ink">{c.nextHearing ?? "Not scheduled"}</dd>
          </dl>
          <Link href={`/advocate/cases/${c.id}`} className="mt-4 inline-flex items-center gap-1.5 font-heading text-sm font-bold text-brand hover:underline">
            <DescriptionIcon size={18} /> View Case Details <ArrowForwardIcon size={18} />
          </Link>
        </div>
      ) : (
        <p className="px-5 pt-2 pb-5 text-sm text-body">No case is linked to this appointment yet. A case is opened once you take on the matter.</p>
      )}
    </Card>
  );
}

type Step = { label: string; at?: string; state: "done" | "current" | "todo" | "cancelled" };

function timeline(a: Appointment): Step[] {
  const when = `${dateParts(a.date).long} · ${a.start}`;
  const booked: Step = { label: "Booked", at: a.bookedAt, state: "done" };
  if (a.status === "Cancelled") return [booked, { label: "Cancelled", state: "cancelled" }];
  return [
    booked,
    { label: "Confirmed", at: a.confirmedAt, state: a.confirmedAt ? "done" : "current" },
    { label: "Upcoming", at: when, state: a.status === "Confirmed" ? "current" : a.status === "Completed" ? "done" : "todo" },
    { label: "Completed", at: a.status === "Completed" ? `${dateParts(a.date).long} · ${a.end}` : undefined, state: a.status === "Completed" ? "done" : "todo" },
  ];
}

export function AppointmentTimeline({ a }: { a: Appointment }) {
  const steps = timeline(a);
  return (
    <Card icon={<ScheduleIcon size={26} />} title="Appointment Timeline">
      <ol className="flex px-3 pt-4 pb-5">
        {steps.map((s, i) => (
          <li key={s.label} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && <span aria-hidden className={`absolute top-4 right-1/2 h-[3px] w-full ${s.state === "todo" ? "bg-line" : "bg-brand"}`} />}
            <span
              className={`relative flex size-8 items-center justify-center rounded-full ${
                s.state === "done" ? "bg-[#14894a] text-white" : s.state === "current" ? "bg-brand text-white ring-4 ring-mint" : s.state === "cancelled" ? "bg-[#d93636] text-white" : "bg-[#dde3e0] text-white"
              }`}
            >
              {s.state === "done" ? <CheckIcon size={20} /> : s.state === "current" ? <CalendarMonthIcon size={17} /> : s.state === "cancelled" ? <CloseIcon size={18} /> : null}
            </span>
            <span className="mt-2 font-heading text-[15px] font-bold text-navy">{s.label}</span>
            <span className="mt-0.5 max-w-[150px] text-[13px] leading-snug text-body">{s.at ?? "—"}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
}

// shortcut: join, reschedule and cancel have no backend yet (data-pending shows a notice); wire them to the appointments API
// (cancel needs a confirm step).
export function AppointmentActions({ a }: { a: Appointment }) {
  const outline = "flex w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-brand py-3 font-heading text-[15px] font-bold text-navy hover:bg-mint";
  return (
    <Card icon={<BoltIcon size={26} />} title="Appointment Actions">
      <div className="flex flex-col gap-3 px-5 pt-2 pb-5">
        {a.status === "Confirmed" && a.mode === "Video Call" && (
          <button type="button" data-pending="Video meetings" className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 font-heading text-[15px] font-bold text-white hover:bg-brand-deep">
            <VideocamIcon size={22} /> Join Video Meeting <ArrowForwardIcon size={20} />
          </button>
        )}
        {isUpcoming(a) && (
          <>
            <button type="button" data-pending="Rescheduling" className={outline}><CalendarMonthIcon size={20} className="text-brand" /> Reschedule Appointment</button>
            <button type="button" data-pending="Cancelling appointments" className={outline}><CloseIcon size={20} className="text-brand" /> Cancel Appointment</button>
          </>
        )}
        <Link href="/advocate/messages" className={outline}><ChatIcon size={20} className="text-brand" /> Message Client</Link>
      </div>
    </Card>
  );
}

// shortcut: notes are not saved yet (no backend, data-pending shows a notice); keep the text private to the advocate when wiring it up.
export function AppointmentNotes() {
  return (
    <Card icon={<DescriptionIcon size={26} />} title="Notes">
      <div className="px-5 pt-2 pb-5">
        <label htmlFor="appointment-notes" className="sr-only">Private notes</label>
        <textarea id="appointment-notes" rows={5} placeholder="Add private notes about this appointment..." className="w-full resize-y rounded-xl border border-line px-4 py-3 text-[15px] text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/20" />
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-[13px] text-body"><LockIcon size={16} /> Only visible to you</span>
          <button type="button" data-pending="Saving notes" className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 font-heading text-sm font-bold text-white hover:bg-brand-deep">
            <SaveIcon size={18} /> Save Note
          </button>
        </div>
      </div>
    </Card>
  );
}
