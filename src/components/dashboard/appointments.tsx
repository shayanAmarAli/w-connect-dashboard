import { formatPkr, formatTime } from "@/lib/format";
import {
  CalendarMonthIcon,
  CheckCircleIcon,
  CheckIcon,
  CloseIcon,
  DescriptionIcon,
  LockIcon,
  MonitorHeartIcon,
  PaidIcon,
  PauseCircleIcon,
  PersonIcon,
  SaveIcon,
  ScheduleIcon,
  VideocamIcon,
} from "../icons";
import { PersonPhoto } from "../person-photo";
import { type Appointment, ConsultationChip, MODE_LABEL, SLOT_MINUTES, endOf, instantParts, isCancelled, isDone, isUpcoming } from "./consultation-status";
import { Card, StatCard, ViewAll } from "./ui";

// Appointments (screen 35) and Appointment Details (42) parts, from GET /consultations/assigned. The actions card is a
// client component in appointment-actions.tsx.

export function AppointmentStats({ appointments }: { appointments: Appointment[] }) {
  const count = (f: (a: Appointment) => boolean) => appointments.filter(f).length;
  const stats = [
    { label: "Total Appointments", value: appointments.length, icon: <CalendarMonthIcon size={30} />, tile: "bg-[#e2f3e9] text-brand" },
    { label: "Upcoming", value: count(isUpcoming), icon: <ScheduleIcon size={30} />, tile: "bg-[#e1edff] text-[#2563c9]" },
    { label: "Completed", value: count(isDone), icon: <CheckCircleIcon size={30} />, tile: "bg-[#e2f3e9] text-[#137a46]" },
    { label: "Cancelled", value: count(isCancelled), icon: <PauseCircleIcon size={30} />, tile: "bg-[#fff1df] text-[#f08a00]" },
  ];
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
      {stats.map((s) => (
        <StatCard key={s.label} icon={s.icon} tile={s.tile} label={s.label} value={s.value} />
      ))}
    </div>
  );
}

// The API keeps no activity log, so this lists the latest consultations by date with their current state.
export function RecentActivity({ appointments }: { appointments: Appointment[] }) {
  const recent = appointments.toSorted((a, b) => b.scheduledAt.localeCompare(a.scheduledAt)).slice(0, 3);
  return (
    <Card icon={<MonitorHeartIcon size={26} />} title="Recent Activity" action={<ViewAll href="/advocate/notifications" />}>
      {recent.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted">No activity yet.</p>
      ) : (
        <ul className="px-5 pb-2">
          {recent.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-line py-3 text-[14px] last:border-0">
              <span className="flex w-[190px] items-center gap-3 text-ink">
                <span aria-hidden className="size-2.5 rounded-full bg-brand" />
                {instantParts(a.scheduledAt).long} – {formatTime(a.scheduledAt)}
              </span>
              <span className="min-w-0 flex-1 text-ink">{MODE_LABEL[a.mode]} consultation with {a.clientName}</span>
              <ConsultationChip status={a.status} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// ——— Appointment Details (42) ———

export function AppointmentOverview({ a }: { a: Appointment }) {
  const d = instantParts(a.scheduledAt);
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
                <span className="block font-heading text-lg font-bold text-navy">{formatTime(a.scheduledAt)} – {formatTime(endOf(a.scheduledAt))}</span>
                <span className="text-sm text-body">({SLOT_MINUTES} Minutes)</span>
              </span>
            </p>
            <p className="flex items-start gap-3">
              <VideocamIcon size={26} className="mt-0.5 text-brand" />
              <span>
                <span className="block font-heading text-lg font-bold text-navy">{a.mode === "in_person" ? "In-Person Consultation" : "Online Consultation"}</span>
                <span className="text-sm text-body">({MODE_LABEL[a.mode]})</span>
              </span>
            </p>
          </div>
          <p className="flex items-start gap-3">
            <PaidIcon size={26} className="mt-0.5 text-brand" />
            <span>
              <span className="block font-heading text-lg font-bold text-navy">{formatPkr(a.feePkr)} consultation fee</span>
              {a.lawyerSharePkr != null && <span className="text-sm text-body">Your share: {formatPkr(a.lawyerSharePkr)}</span>}
            </span>
          </p>
        </div>
      </div>
    </Card>
  );
}

// The API shares the client's name and photo with the advocate, not their contact details.
export function ClientInformation({ a }: { a: Appointment }) {
  return (
    <Card icon={<PersonIcon size={26} />} title="Client Information">
      <div className="flex items-center gap-5 px-5 pt-2 pb-5">
        <PersonPhoto name={a.clientName} photoUrl={a.clientPhotoUrl} px={112} className="size-28 rounded-full" />
        <p className="font-heading text-lg font-bold text-navy">{a.clientName}</p>
      </div>
    </Card>
  );
}

type Step = { label: string; at?: string; state: "done" | "current" | "todo" | "cancelled" };

const CANCELLED_LABEL: Partial<Record<Appointment["status"], string>> = {
  declined: "Declined",
  cancelled_by_client: "Cancelled by client",
  cancelled_by_lawyer: "Cancelled by you",
  no_show: "No-show",
  expired: "Expired unpaid",
};

function timeline(a: Appointment): Step[] {
  const when = `${instantParts(a.scheduledAt).long} · ${formatTime(a.scheduledAt)}`;
  const booked: Step = { label: "Booked", state: "done" };
  if (isCancelled(a)) return [booked, { label: CANCELLED_LABEL[a.status] ?? "Cancelled", state: "cancelled" }];
  return [
    booked,
    { label: "Confirmed", at: a.status === "requested" ? "Awaiting payment" : undefined, state: a.status === "requested" ? "current" : "done" },
    { label: "Scheduled", at: when, state: a.status === "confirmed" ? "current" : isDone(a) ? "done" : "todo" },
    { label: "Completed", at: a.status === "completion_requested" ? "Waiting for the client to confirm" : undefined, state: a.status === "completed" ? "done" : a.status === "completion_requested" ? "current" : "todo" },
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
