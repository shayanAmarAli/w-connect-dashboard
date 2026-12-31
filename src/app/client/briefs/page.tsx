import type { Metadata } from "next";
import { BriefList, BriefsSafeStrip } from "@/components/client/briefs";
import { NeedHelpCard, PageBanner, QuickActions } from "@/components/dashboard/ui";
import { CalendarMonthIcon, EditNoteIcon, GroupsIcon, MenuBookIcon, NoteAddIcon } from "@/components/icons";
import { SITE } from "@/components/site-url";
import { getProblems } from "@/lib/api/matters";

export const metadata: Metadata = { title: "My Legal Briefs — WakeelConnect" };

// My Legal Briefs (screen 13): filterable brief list, with help and quick links (as tiles, design-variants C8) in the
// right rail and the reassurance strip under both. Newest brief first.
export default async function ClientBriefsPage() {
  const problems = (await getProblems()).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  return (
    <>
      <PageBanner crumb="My Legal Briefs" icon={<EditNoteIcon size={38} />} title="My Legal Briefs" subtitle="Track your legal requests and get updates from our verified advocates." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <BriefList problems={problems} />
          </div>
          <div className="flex flex-col gap-5">
            <NeedHelpCard />
            <QuickActions
              title="Quick Links"
              items={[
                { label: "Post a New Legal Brief", href: `${SITE}/post-a-brief`, icon: <NoteAddIcon size={24} /> },
                { label: "Find a Lawyer", href: `${SITE}/find-a-lawyer`, icon: <GroupsIcon size={24} /> },
                { label: "Book a Consultation", href: `${SITE}/book-consultation`, icon: <CalendarMonthIcon size={24} /> },
                { label: "Explore Legal Guides", href: "/client/guides", icon: <MenuBookIcon size={24} /> },
              ]}
            />
          </div>
        </div>
        <BriefsSafeStrip />
      </div>
    </>
  );
}
