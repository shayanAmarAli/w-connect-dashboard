import type { Metadata } from "next";
import { FavoriteAdvocates } from "@/components/client/favorites";
import { NeedHelpCard, PageBanner, TipsCard } from "@/components/dashboard/ui";
import { FavoriteIcon, StarIcon } from "@/components/icons";

export const metadata: Metadata = { title: "Favorites — WakeelConnect" };

// Favorites (screen 18): saved advocates with search; why-save tips and help in the right rail.
export default function FavoritesPage() {
  return (
    <>
      <PageBanner crumb="Favorites" icon={<FavoriteIcon size={38} />} title="Favorites" subtitle="Your saved advocates for quick access." />
      <div className="relative -mt-5 flex flex-col gap-5 px-5 lg:px-8">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_420px]">
          <div className="flex min-w-0 flex-col gap-5">
            <FavoriteAdvocates />
          </div>
          <div className="flex flex-col gap-5">
            <TipsCard title="Why Save Advocates?" icon={<StarIcon size={26} />} tips={["Quick access to your trusted lawyers", "Book consultations faster", "Get updates on your cases"]} />
            <NeedHelpCard />
          </div>
        </div>
      </div>
    </>
  );
}
