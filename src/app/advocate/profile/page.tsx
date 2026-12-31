import type { Metadata } from "next";
import { PracticeAreas, ProfileStatus, ProfileTabs, YourStatistics } from "@/components/dashboard/profile";
import { NeedHelpCard, PageBanner } from "@/components/dashboard/ui";
import { PersonIcon } from "@/components/icons";
import { getLookups, getMyLawyerProfile } from "@/lib/api/profile";
import { getApplication } from "@/lib/api/verification";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "My Profile — WakeelConnect" };

// My Profile (screen 32): tabbed personal and professional details, with status, practice areas and stats in the right rail.
export default async function ProfilePage() {
  const [user, lawyer, lookups, application] = await Promise.all([requireUser("lawyer"), getMyLawyerProfile(), getLookups(), getApplication()]);
  const account = { name: user.name ?? "", email: user.email ?? "", mobile: user.mobile ?? "", photoUrl: lawyer?.photoUrl ?? user.photoUrl };
  const profile = lawyer && {
    bio: lawyer.bio ?? "",
    primary: lawyer.primary,
    specializations: lawyer.specializations,
    languages: lawyer.languages,
    years: lawyer.years,
    barCouncil: lawyer.barCouncil,
    verified: lawyer.verified,
    rating: lawyer.rating,
    reviews: lawyer.reviews,
  };
  const documents = application?.documents.map((d) => ({ label: d.label, provided: d.provided })) ?? null;
  return (
    <>
      <PageBanner crumb="My Profile" icon={<PersonIcon size={38} />} title="My Profile" subtitle="Manage your professional information and credentials." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <ProfileTabs account={account} lawyer={profile} specializationOptions={lookups.specializations.map((s) => s.name)} documents={documents} />
          <div className="flex flex-col gap-5">
            <ProfileStatus verified={!!lawyer?.verified} />
            <PracticeAreas areas={lawyer?.specializations ?? []} />
            <YourStatistics lawyer={profile} />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
