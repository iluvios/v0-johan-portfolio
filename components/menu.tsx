"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Menu, ArrowUpRight } from "lucide-react";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/contexts/language-context";
import { useSite } from "@/contexts/site-context";
import { AGENCY_CTA_HREF } from "@/lib/site";
import { usePortfolioCopy } from "@/lib/portfolio";
import LanguageToggle from "./language-toggle";

export default function MenuComponent({ portfolio = false }: { portfolio?: boolean }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { language } = useLanguage();
  const { isAgency, config } = useSite();
  const { copy } = usePortfolioCopy();

  const items = portfolio
    ? [
        { href: "/projects", label: copy.workNav },
        { href: "/#skills", label: copy.offer },
        { href: "/#about", label: language === "en" ? "About" : "Sobre mí" },
        { href: "/notes", label: language === "en" ? "Notes" : "Notas" },
        { href: "/about", label: "CV" },
        { href: "/contact", label: copy.talk },
      ]
    : isAgency
    ? language === "en"
      ? [
          { href: "/", label: "Home" },
          { href: "/services", label: "Services" },
          { href: "/services#pricing", label: "Pricing" },
          { href: "/projects", label: "Work" },
          { href: "/about", label: "About" },
        ]
      : [
          { href: "/", label: "Inicio" },
          { href: "/services", label: "Servicios" },
          { href: "/services#pricing", label: "Precios" },
          { href: "/projects", label: "Casos" },
          { href: "/about", label: "Nosotros" },
        ]
    : language === "en"
      ? [
          { href: "/", label: "Home" },
          { href: "/projects", label: "Work" },
          { href: "/about", label: "About & CV" },
          { href: "/contact", label: "Let’s talk" },
        ]
      : [
          { href: "/", label: "Inicio" },
          { href: "/projects", label: "Proyectos" },
          { href: "/about", label: "Sobre mí y CV" },
          { href: "/contact", label: "Hablemos" },
        ];

  const mobileItems = isAgency
    ? [
        ...items,
        {
          href: "/contact",
          label: language === "en" ? "Free audit" : "Diagnóstico gratis",
        },
      ]
    : portfolio
      ? [{ href: "/", label: language === "en" ? "Home" : "Inicio" }, ...items]
      : items;

  const ctaLabel = isAgency
    ? language === "en"
      ? "Free audit"
      : "Diagnóstico gratis"
    : copy.talk;

  const active = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    const query = window.matchMedia(portfolio ? "(min-width: 840px)" : "(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (query.matches) setOpen(false);
    };
    query.addEventListener("change", closeOnDesktop);
    return () => query.removeEventListener("change", closeOnDesktop);
  }, [portfolio]);

  return (
    <>
      <nav className="desktop-nav" aria-label={copy.navigation}>
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active(item.href) ? "page" : undefined}
          >
            {item.label}
            {portfolio && item.href === "/contact" && <ArrowUpRight size={17} aria-hidden="true" />}
          </Link>
        ))}
        <LanguageToggle compact={portfolio} />
        {!portfolio && (
          <Link
            href={isAgency ? AGENCY_CTA_HREF : "/contact"}
            {...(isAgency && AGENCY_CTA_HREF.startsWith("http")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="nav-contact"
            aria-current={active("/contact") ? "page" : undefined}
          >
            {ctaLabel}
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        )}
      </nav>
      {portfolio && <LanguageToggle compact />}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            className="mobile-menu-trigger"
            aria-label={copy.menu}
          >
            {copy.menu}
            <Menu size={20} aria-hidden="true" />
          </button>
        </SheetTrigger>
        <SheetContent
          closeLabel={copy.close}
          className={`flex w-full flex-col overflow-y-auto sm:max-w-md${portfolio ? " asj-drawer" : ""}`}
          style={{
            paddingTop: portfolio ? "max(1.45rem, env(safe-area-inset-top))" : "max(5rem, env(safe-area-inset-top))",
            paddingBottom: "max(2rem, env(safe-area-inset-bottom))",
          }}
        >
          <SheetHeader>
            {portfolio && <Image alt="A.S.J." src="/brand/asj/wordmark.svg" unoptimized width={94} height={28} />}
            <SheetTitle className={portfolio ? "sr-only" : undefined}>{copy.navigation}</SheetTitle>
            <SheetDescription className={portfolio ? "sr-only" : undefined}>{copy.menuDescription}</SheetDescription>
          </SheetHeader>
          <nav className="mobile-navigation" aria-label={copy.navigation}>
            {mobileItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={active(item.href) ? "page" : undefined}
              >
                {item.label}
                {(!portfolio || item.href === "/contact") && <ArrowUpRight size={24} aria-hidden="true" />}
              </Link>
            ))}
          </nav>
          <Separator />
          <LanguageToggle />
          <a href={`mailto:${config.email}`} className="text-link">
            {config.email}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </SheetContent>
      </Sheet>
    </>
  );
}
