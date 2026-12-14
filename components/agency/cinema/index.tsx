"use client";

import { useContext, useEffect, useRef, useState, type MouseEvent } from "react";
import { EnergyImages } from "../image";
import { ArrowDown, ArrowUp, ArrowUpRight, MoveHorizontal, Pause, Play, X } from "lucide-react";
import AgencyBrandMark from "@/components/agency-brand-mark";
import copy from "@/docs/energy-media/copy/cinema.json";
import { useAgency } from "../context";
import { useMotionSetting } from "../motion";
import { scenes, useTour } from "./use-tour";
import frames from "./frames.json";

function number(i: number) {
  return String(i).padStart(2, "0");
}
const last = scenes.length - 1;
const sources = frames.filter((frame) => frame.media);
const fallback = frames.find((frame) => !frame.media)!;

function Plan() {
  const {
    language,
    t: { offer: o },
  } = useAgency();
  const text = copy[language];
  return (
    <div className="emf-offer-sheet">
      <h2 id="emf-panel-heading">{o.name}</h2>
      <p className="emf-sheet-amount">{o.fee}</p>
      <p>{o.scope}</p>
      <p>{o.lead}</p>
      <dl>
        <div>
          <dt>{o.siteLabel}</dt>
          <dd>{o.site}</dd>
        </div>
        <div>
          <dt>{o.existingLabel}</dt>
          <dd>{o.existing}</dd>
        </div>
        <div>
          <dt>{o.extraLabel}</dt>
          <dd>
            {o.extra} {o.retail}
          </dd>
        </div>
      </dl>
      <div className="emf-sheet-actions">
        <a className="emf-cta" href="/contact">
          {o.contact}
          <ArrowUpRight size={20} aria-hidden="true" />
        </a>
        <a className="emf-exit" href="/services#pricing">
          {text.details}
          <ArrowUpRight size={18} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

function Poster({ index }: { index: number }) {
  const assets = useContext(EnergyImages);
  const file = (prefix: string) => {
    const url = "/brand/energy/cinema/" + prefix + "-" + index + ".webp";
    return assets[url] ?? url;
  };
  return (
    <picture className="emf-poster" aria-hidden="true">
      {sources.map(({ name, media, width, height }) => (
        <source key={name} media={media} srcSet={file(name)} width={width} height={height} />
      ))}
      <img
        alt=""
        src={file(fallback.name)}
        decoding="async"
        fetchPriority={index === 0 ? "high" : "low"}
        loading={index === 0 ? "eager" : "lazy"}
        width={fallback.width}
        height={fallback.height}
      />
    </picture>
  );
}

export function Cinema() {
  const {
    language,
    t: { nav, offer },
    setLanguage,
  } = useAgency();
  const text = copy[language];
  const other = language === "en" ? "es" : "en";
  const { paused, reduced, toggle } = useMotionSetting();
  const [panel, setPanel] = useState<"plan" | "menu" | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const { root, canvas, live, goTo, active, hasSound, audible, toggleSound, modelEvents } = useTour(
    paused,
    reduced,
    panel !== null,
  );
  const current = text.chapters[active];
  const mute = audible ? text.playing : text.muted;
  const action = paused ? nav.play : nav.pause;
  useEffect(() => {
    const sheet = dialog.current!;
    if (panel) {
      if (!sheet.open) sheet.showModal();
      sheet.scrollTop = 0;
    } else if (sheet.open) sheet.close();
  }, [panel]);
  function choose(event: MouseEvent<HTMLAnchorElement>, which: number) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    if (panel) {
      dialog.current?.close();
      setPanel(null);
      requestAnimationFrame(() => goTo(which));
    } else goTo(which);
  }
  function chapterLink(i: number) {
    return (
      <a
        key={scenes[i]}
        href={"#" + scenes[i]}
        onClick={(e) => choose(e, i)}
        aria-current={active === i ? "step" : undefined}
      >
        <span>{text.chapters[i].label}</span>
        <i aria-hidden="true" />
      </a>
    );
  }

  return (
    <div
      data-em=""
      className="em-film"
      ref={root}
      lang={language}
      data-paused={paused || undefined}
      data-live={live || undefined}
    >
      <a href="#main-content" className="em-skip">
        {nav.skip}
      </a>
      <div className="emf-stage" aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <div className="emf-matte" aria-hidden="true" />
      <header className="em-film-header">
        <a href="#start" onClick={(e) => choose(e, 0)} title={nav.back} className="emf-main-link">
          <AgencyBrandMark still={paused} className="em-film-logo" />
        </a>
        <a href="#start" onClick={(e) => choose(e, 0)} aria-label={nav.back} className="emf-counter">
          <span key={active}>{number(active)}</span>
          <i />
          <span>{number(last)}</span>
        </a>
        <div className="em-film-tools">
          {hasSound && (
            <button
              type="button"
              className="emf-mixer"
              onClick={toggleSound}
              aria-label={text.sound}
              aria-pressed={audible}
              title={mute}
            >
              <i aria-hidden="true">
                {Array.from({ length: 7 }, (_, i) => (
                  <b key={i} />
                ))}
              </i>
              <span>{mute}</span>
            </button>
          )}
          {!reduced && (
            <button
              className="emf-freeze"
              type="button"
              title={action}
              aria-label={action}
              onClick={toggle}
            >
              {paused ? (
                <Play size={16} fill="currentColor" aria-hidden="true" />
              ) : (
                <Pause size={16} fill="currentColor" aria-hidden="true" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setLanguage(other)}
            className="emf-dub"
            lang={other}
            aria-label={nav.lang}
            title={nav.lang}
          >
            {other.toUpperCase()}
          </button>
          <button
            type="button"
            className="emf-contents"
            onClick={() => setPanel("menu")}
            aria-haspopup="dialog"
            aria-label={nav.menu}
            title={nav.menu}
          >
            <i />
            <i />
          </button>
        </div>
      </header>

      <nav className="emf-rail" aria-label={text.overview}>
        {scenes.slice(1).map((_, i) => chapterLink(i + 1))}
      </nav>

      <main id="main-content" tabIndex={-1}>
        {text.chapters.map(({ headline, line, label }, i) => {
          const H = i === 0 ? "h1" : "h2";
          return (
            <section id={scenes[i]} key={scenes[i]} className="emf-shot" aria-label={label}>
              {!live && <Poster index={i} />}
              <div className="emf-line">
                <H>
                  {headline[0]}
                  <br /> {headline[1]}
                </H>
                {i === last ? (
                  <div className="emf-offer-row">
                    <p className="emf-final-price">{offer.fee}</p>
                    <a className="emf-proof" href="/projects" tabIndex={active === last ? 0 : -1}>
                      {nav.work}
                      <ArrowUpRight size={17} strokeWidth={1.7} aria-hidden="true" />
                    </a>
                  </div>
                ) : (
                  <p>{line}</p>
                )}
              </div>
            </section>
          );
        })}
        <span aria-live="polite" aria-atomic="true" className="em-visually-hidden">
          {current.label}
        </span>
      </main>

      {live && !paused && (
        <button
          type="button"
          className="emf-prop"
          aria-label={current.action}
          aria-describedby="emf-gestures"
          {...modelEvents}
        >
          <span className="em-visually-hidden" id="emf-gestures">
            {text.gesture}
          </span>
          <span className="emf-gesture-note" aria-hidden="true">
            <MoveHorizontal size={18} />
            <span>{text.interact}</span>
            <span>{text.shortGesture}</span>
          </span>
        </button>
      )}

      <div className="emf-controls">
        <a
          className="emf-scroll"
          href={"#" + scenes[active === last ? 0 : active + 1]}
          onClick={(e) => choose(e, active === last ? 0 : active + 1)}
        >
          {active === last ? (
            <ArrowUp size={18} aria-hidden="true" />
          ) : (
            <ArrowDown size={18} aria-hidden="true" />
          )}
          <span>{active === last ? text.restart : active === 0 ? text.scroll : text.next}</span>
        </a>
        <a
          href="/services#pricing"
          className="emf-cta"
          aria-haspopup="dialog"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              setPanel("plan");
            }
          }}
        >
          {text.pricing}
          <ArrowUpRight size={21} strokeWidth={1.65} aria-hidden="true" />
        </a>
      </div>

      <dialog
        className="emf-sheet"
        ref={dialog}
        aria-labelledby="emf-panel-heading"
        onClose={() => setPanel(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="emf-sheet-inner">
          <div className="emf-sheet-head">
            <AgencyBrandMark still className="em-film-logo" />
            <button type="button" aria-label={nav.close} onClick={() => dialog.current?.close()}>
              <X size={25} aria-hidden="true" />
            </button>
          </div>
          {panel !== "menu" ? (
            <Plan />
          ) : (
            <div className="emf-directory">
              <h2 className="em-visually-hidden" id="emf-panel-heading">
                {nav.menu}
              </h2>
              <nav className="emf-destinations" aria-label={nav.menu}>
                {[
                  [nav.work, "/projects"],
                  [nav.area, "/industries"],
                  [nav.about, "/about"],
                  [nav.contact, "/contact"],
                  [text.original, "/v1"],
                ].map(([label, href]) => (
                  <a href={href} key={href}>
                    {label}
                    <ArrowUpRight size={28} strokeWidth={1.4} aria-hidden="true" />
                  </a>
                ))}
              </nav>
              <nav className="emf-chapters" aria-label={text.overview}>
                {scenes.map((_, i) => chapterLink(i))}
              </nav>
              <button type="button" className="emf-cta" onClick={() => setPanel("plan")}>
                {text.pricing}
                <ArrowUpRight size={20} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
