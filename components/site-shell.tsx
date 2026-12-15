"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import { AgencyFrame } from "@/components/agency/frame";
import { AgencyProvider } from "@/components/agency/context";
import type { AgencyContent } from "@/lib/agency/content";
import { useLanguage } from "@/contexts/language-context";
import { useSite } from "@/contexts/site-context";

export default function SiteShell({ children,agency }: { children: ReactNode;agency?:AgencyContent }) {
  const pathname = usePathname();
  const { isAgency } = useSite();
  const {language,setLanguage}=useLanguage();

  // /cv and /proposals/* are standalone, chrome-free pages for sharing and printing.
  if (pathname === "/cv" || pathname?.startsWith("/proposals") || pathname?.startsWith("/cotizacion")) {
    return <>{children}</>;
  }

  if (isAgency && agency && !pathname.startsWith("/admin")) {
    return <AgencyProvider data={agency} language={language} setLanguage={setLanguage} pathname={pathname}>
      {pathname === "/" || pathname === "/v2" ? children : <AgencyFrame>{children}</AgencyFrame>}
    </AgencyProvider>;
  }

  return (
    <>
      <Navigation />
      <main id="main-content" tabIndex={-1} className="site-main">
        {children}
      </main>
      <Footer />
    </>
  );
}
