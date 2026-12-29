import type { Metadata } from "next";
import { ClientTable } from "@/components/dashboard/clients";
import { PageBanner } from "@/components/dashboard/ui";
import { GroupsIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Clients — WakeelConnect" };

// Clients list. There is no mockup, so it is one table in the dashboard's style; each row opens Client Details (56).
export default function ClientsPage() {
  return (
    <>
      <PageBanner crumb="Clients" icon={<GroupsIcon size={38} />} title="Clients" subtitle="View your clients, their cases and contact details." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <ClientTable />
      </div>
    </>
  );
}
