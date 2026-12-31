import type { Metadata } from "next";
import { type ClientRow, ClientTable } from "@/components/dashboard/clients";
import { PageBanner } from "@/components/dashboard/ui";
import { GroupsIcon } from "@/components/icons";
import { getAssignedConsultations, getAssignedMatters } from "@/lib/api/practice";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Clients — WakeelConnect" };

// Clients list. There is no mockup, so it is one table in the dashboard's style. The API has no clients endpoint, so the
// list gathers the people from the advocate's consultations and matters, newest first.
// shortcut: rows are grouped by the client's name (the API shares no client id with advocates), so two clients with the
// same name share a row; group by id once the API exposes one.
export default async function ClientsPage() {
  const [consultations, matters] = await Promise.all([getAssignedConsultations(), getAssignedMatters()]);
  // Consultations newest first, so each client's first row is their latest; clients with only a matter go last.
  const rows = new Map<string, ClientRow>();
  for (const c of consultations.toSorted((a, b) => b.scheduledAt.localeCompare(a.scheduledAt))) {
    const row = rows.get(c.clientName);
    if (row) row.consultations++;
    else rows.set(c.clientName, { name: c.clientName, photoUrl: c.clientPhotoUrl, consultations: 1, matters: 0, lastSeen: formatDate(c.scheduledAt), href: `/advocate/appointments/${c.id}` });
  }
  for (const m of matters) {
    const row = rows.get(m.clientName);
    if (row) row.matters++;
    else rows.set(m.clientName, { name: m.clientName, consultations: 0, matters: 1, href: `/advocate/cases/${m.id}` });
  }
  const clients = [...rows.values()];

  return (
    <>
      <PageBanner crumb="Clients" icon={<GroupsIcon size={38} />} title="Clients" subtitle="The clients you've consulted with or represent." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <ClientTable clients={clients} />
      </div>
    </>
  );
}
