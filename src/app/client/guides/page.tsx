import type { Metadata } from "next";
import { GuideBrowser, PopularGuides } from "@/components/client/guides";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { MenuBookIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Legal Guides — WakeelConnect" };

// Legal Guides (screen 19): topic tabs, search and guide cards; popular guides and help in the right rail. The mockup's
// "Still Have Questions?" card with the robot mascot is the shared Need Help card (design-variants C1).
export default function GuidesPage() {
  return (
    <>
      <PageBanner crumb="Legal Guides" icon={<MenuBookIcon size={38} />} title="Legal Guides" subtitle="Easy-to-understand guides on Pakistani laws and legal processes." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <GuideBrowser />
          </div>
          <div className="flex flex-col gap-5">
            <PopularGuides />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
