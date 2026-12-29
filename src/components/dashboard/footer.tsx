import Image from "next/image";

// Slim dashboard footer (design-variants C3): copyright row over a faint skyline. The full footer is the website's.
export function DashboardFooter() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-footer text-white">
      <Image src="/images/skyline-right.webp" alt="" width={507} height={321} className="pointer-events-none absolute right-[18%] bottom-0 hidden h-[70px] w-auto opacity-10 brightness-0 invert md:block" />
      <div className="relative flex flex-col gap-1 px-5 py-5 text-sm text-white/90 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <p>© 2025 WakeelConnect. All rights reserved.</p>
        <p>Legal Help. Made Easy.</p>
      </div>
    </footer>
  );
}
