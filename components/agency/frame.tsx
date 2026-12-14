"use client";
import { AgencyImage } from "@/components/agency/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, ArrowUp, Globe2, Menu, Pause, Play, X } from "lucide-react";
import AgencyBrandMark from "@/components/agency-brand-mark";
import { useAgency } from "./context";
import { MotionPaused, useMotionSetting } from "./motion";

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="em-caption">
      <i aria-hidden="true" />
      {children}
    </div>
  );
}

export function Primary({
  href,
  children,
  variant = "dark",
}: {
  href: string;
  children: ReactNode;
  variant?: "dark" | "light";
}) {
  const Icon = href.startsWith("#") ? ArrowDown : href.startsWith("/") ? ArrowUpRight : ArrowRight;
  return (
    <a className={"em-go em-go-" + variant} href={href}>
      {children}
      <Icon aria-hidden="true" strokeWidth={2} size={20} />
    </a>
  );
}

function Language() {
  const { language, setLanguage, t } = useAgency();
  const next = language === "en" ? "es" : "en";
  return (
    <button
      className="em-language"
      lang={next}
      aria-label={t.nav.lang}
      title={t.nav.lang}
      onClick={() => setLanguage(next)}
    >
      <Globe2 size={17} aria-hidden="true" />
      {next.toUpperCase()}
    </button>
  );
}

type MotionSetting = ReturnType<typeof useMotionSetting>;

function MotionButton({ paused, toggle, reduced, compact = false }: MotionSetting & { compact?: boolean }) {
  const {
    t: { nav },
  } = useAgency();
  const label = paused ? nav.play : nav.pause;
  if (reduced) return null;
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={compact ? "em-pause" : undefined}
      onClick={toggle}
    >
      {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
      {!compact && label}
    </button>
  );
}

function useContactLink() {
  const { t, pathname } = useAgency();
  const sector = t.sectors.find((i) => pathname === "/industries/" + i.slug);
  return sector ? "/contact?industry=" + sector.slug : "/contact";
}

function Navigation(motion: MotionSetting) {
  const {
    t: { nav },
    pathname,
  } = useAgency();
  const [expanded, setExpanded] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const ref = useRef<HTMLElement>(null);
  const here = pathname === "/" || pathname === "/v1";
  const how = here ? "#story" : "/v1#story";
  const price =
    here || pathname === "/services" || pathname.startsWith("/industries/")
      ? "#pricing"
      : "/services#pricing";
  useEffect(() => {
    const el = ref.current!;
    const fix = () => el.toggleAttribute("data-fixed", window.scrollY > 26);
    fix();
    window.addEventListener("scroll", fix, { passive: true });
    return () => window.removeEventListener("scroll", fix);
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExpanded(false);
        burger.current?.focus();
      }
    };
    const outside = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) setExpanded(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [expanded]);
  const contact = useContactLink();
  const pages = [
    [how, nav.how],
    ["/industries", nav.area],
    ["/projects", nav.work],
    ["/about", nav.about],
    [contact, nav.contact],
  ];
  return (
    <header ref={ref} className="em-header" data-open={expanded || undefined} data-home={here || undefined}>
      <div className="em-wrap em-nav">
        <a
          className="em-mark"
          href="/"
          aria-label={"Energy Media · " + nav.home}
          onClick={() => setExpanded(false)}
        >
          <AgencyBrandMark still={motion.paused} />
        </a>
        <div className="em-actions">
          <MotionButton {...motion} compact />
          <Language />
          <a className="em-price-link" href={price} onClick={() => setExpanded(false)}>
            {nav.plan}
            <ArrowDown size={16} aria-hidden="true" />
          </a>
          <button
            ref={burger}
            className="em-menu"
            aria-label={expanded ? nav.close : nav.menu}
            aria-controls="em-pages"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <X /> : <Menu />}
          </button>
        </div>
        <nav id="em-pages" className="em-links">
          {pages.map(([url, name]) => (
            <a
              key={url}
              href={url}
              aria-current={
                url === pathname || (url === "/industries" && pathname.startsWith("/industries/"))
                  ? "page"
                  : undefined
              }
              onClick={() => setExpanded(false)}
            >
              {name}
              <ArrowUpRight aria-hidden="true" size={24} />
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

function Footer({ tour, ...motion }: MotionSetting & { tour: boolean }) {
  const { t, email } = useAgency();
  const contact = useContactLink();
  const { nav } = t;
  return (
    <footer className="em-footer">
      <div className="em-wrap">
        <div className="em-foot-grid">
          <div>
            <a href="/" className="em-mark">
              <AgencyBrandMark still={motion.paused} />
            </a>
            <p>{nav.region}</p>
            <a href={"mailto:" + email}>{email}</a>
          </div>
          <div className="em-foot-links">
            <a href="/services">{nav.plan}</a>
            <a href="/projects">{nav.work}</a>
            <a href="/about">{nav.about}</a>
            <a href={contact}>{nav.contact}</a>
            {tour && <a href="/v2">{nav.tour}</a>}
          </div>
          <div className="em-foot-links em-foot-sectors">
            <a href="/industries">{nav.area}</a>
            {t.sectors.map((i) => (
              <a key={i.slug} href={"/industries/" + i.slug}>
                {i.name}
              </a>
            ))}
          </div>
        </div>
        <div className="em-colophon">
          <small>© {new Date().getFullYear()} Energy Media</small>
          <MotionButton {...motion} />
          <a href="#top" aria-label={nav.back} title={nav.back}>
            <ArrowUp size={19} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}

export function AgencyFrame({ children, tour = true }: { children: ReactNode; tour?: boolean }) {
  const { t, pathname } = useAgency();
  const motion = useMotionSetting();
  return (
    <MotionPaused.Provider value={motion.paused}>
      <div data-em="" id="top" data-paused={motion.paused || undefined}>
        <a className="em-skip" href="#main-content">
          {t.nav.skip}
        </a>
        <Navigation key={pathname} {...motion} />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <Footer {...motion} tour={tour} />
      </div>
    </MotionPaused.Provider>
  );
}
