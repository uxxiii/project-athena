"use client";

import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WinterDecor } from "@/components/festive/WinterDecor";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStandaloneApp =
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/staff") ||
    pathname?.startsWith("/chair-scoring") ||
    pathname?.startsWith("/day2-checkin-cnlu") ||
    pathname?.startsWith("/cash-prize-claim-athena26") ||
    pathname?.startsWith("/summit-team-certs-26");

  if (isStandaloneApp) {
    return (
      <main id="main-content" className="flex-1 min-h-screen">
        {children}
      </main>
    );
  }

  return (
    <>
      <WinterDecor />
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
    </>
  );
}
