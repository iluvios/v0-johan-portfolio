"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import MenuComponent from "./menu";
import AgencyBrandMark from "./agency-brand-mark";
import { useLanguage } from "@/contexts/language-context";
import { useSite } from "@/contexts/site-context";

export default function Navigation() {
  const { language } = useLanguage();
  const { isAgency, config } = useSite();
  const pathname = usePathname();
  const portfolio = !isAgency && !pathname.startsWith("/admin");

  if (pathname === "/cv") {
    return null;
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        {language === "en" ? "Skip to content" : "Ir al contenido"}
      </a>
      <header className="site-header" data-brand={portfolio ? "asj" : undefined}>
        <div className="page-shell header-inner">
          <Link
            href="/"
            aria-label={
              language === "en"
                ? `${config.name}, home`
                : `${config.name}, inicio`
            }
            className="brand-link"
          >
            {isAgency ? (
              <AgencyBrandMark />
            ) : portfolio ? (
              <span className="johan-mark">
                <Image unoptimized src="/brand/asj/wordmark.svg" width={222} height={66} alt="A.S.J." />
              </span>
            ) : (
              <Image
                src="/images/logo.png"
                alt="A.S. Johan"
                width={120}
                height={54}
                className="brand-logo"
                priority
              />
            )}
          </Link>
          <MenuComponent portfolio={portfolio} />
        </div>
      </header>
    </>
  );
}
