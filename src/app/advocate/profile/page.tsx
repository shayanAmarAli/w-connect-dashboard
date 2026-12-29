import type { Metadata } from "next";
import { PracticeAreas, ProfileStatus, ProfileTabs, YourStatistics } from "@/components/dashboard/profile";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { PersonIcon } from "@/components/icons";

export const metadata: Metadata = { title: "My Profile — WakeelConnect" };

// My Profile (screen 32): tabbed personal and professional details, with status, practice areas and stats in the right rail.
export default function ProfilePage() {
  return (
    <>
      <PageBanner crumb="My Profile" icon={<PersonIcon size={38} />} title="My Profile" subtitle="Manage your professional information and credentials." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <ProfileTabs />
          <div className="flex flex-col gap-5">
            <ProfileStatus />
            <PracticeAreas />
            <YourStatistics />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
