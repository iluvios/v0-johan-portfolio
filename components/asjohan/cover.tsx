"use client";

import { useState, type PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, RotateCw } from "lucide-react";
import { usePortfolioCopy } from "@/lib/portfolio";
import { PencilLine } from "./print";

// These values affect the paper, flight path and plane, never the click target.
function tilt(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const frame = event.currentTarget;
  const rect = frame.getBoundingClientRect();
  frame.style.setProperty("--mx", String(2 * (event.clientX - rect.left) / rect.width - 1));
  frame.style.setProperty("--my", String(2 * (event.clientY - rect.top) / rect.height - 1));
}

function FlightPath() {
  return (
    <svg className="asj-path" viewBox="0 0 560 560" fill="none" aria-hidden="true">
      <g stroke="currentColor">
        <ellipse cx="280" cy="277" rx="243" ry="200" transform="rotate(-36 280 277)" strokeDasharray="2 6" />
        <path d="M40 328C-24 371 37 444 211 419C390 393 553 246 539 188C533 162 496 153 449 161" strokeWidth="1.45" />
        <path d="M40 328Q83 300 148 286" strokeDasharray="4 5" />
        <path d="M55 109h26m-13-13v26m351 334h29m-14-15v30M28 264h13m-6-7v14M488 82h17m-8-8v16" strokeWidth="1.6" />
      </g>
      <circle cx="466" cy="325" r="4" fill="currentColor" />
    </svg>
  );
}

function PaperPlane() {
  return (
    <svg className="asj-plane" viewBox="0 0 108 92" fill="none" aria-hidden="true">
      <g stroke="var(--ink)" strokeLinejoin="round" strokeWidth="2">
        <path d="m4 34 98-30-41 80-18-23-22 9 8-24Z" fill="var(--paper)" />
        <path d="M29 46 102 4 21 70Z" fill="var(--poppy)" />
        <path d="m21 70 81-66-65 49 6 8Z" fill="var(--cobalt)" />
        <path d="m37 53 65-49-41 80Z" fill="var(--paper)" />
        <path d="m76 34-19 28m4-1 6-10" stroke="var(--cobalt)" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

function Portrait() {
  const { language } = usePortfolioCopy();
  const [flipped, setFlipped] = useState(false);
  const es = language === "es";
  const action = es ? (flipped ? "Volver" : "Girar") : (flipped ? "Back" : "Flip");
  return (
    <figure className="asj-portrait" data-flipped={flipped}
      onPointerMove={tilt} onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty("--mx");
        event.currentTarget.style.removeProperty("--my");
      }}
    >
      <button
        type="button"
        className="asj-flip"
        aria-expanded={flipped}
        aria-controls="asj-postcard"
        aria-label={es ? (flipped ? "Volver a la foto de Johan" : "Girar la foto de Johan") : (flipped ? "Back to Johan’s photo" : "Flip Johan’s photo")}
        onClick={() => setFlipped(!flipped)}
      >
        <RotateCw size={26} strokeWidth={2.6} aria-hidden="true" />
        {action}
      </button>
      <FlightPath />
      <div className="asj-photo-tilt">
        <div className="asj-photo">
          <div className="asj-photo-front" aria-hidden={flipped}>
            <Image
              src="/images/johan/portrait.webp"
              alt="Johan Alvarez"
              width={1254}
              height={1254}
              sizes="(max-width: 760px) 270px, (max-width: 1500px) 42vw, 550px"
              priority
            />
          </div>
          <div className="asj-photo-back" id="asj-postcard" inert={!flipped}>
            <p className="asj-label">{es ? "Mi pregunta para ventas" : "A question I ask sales"}</p>
            <p>{es ? "¿Por qué perdimos " : "Why did we lose "}<em>{es ? "el último negocio?" : "the last deal?"}</em></p>
            <a href="#skills">{es ? "Cómo trabajo" : "How I work"} <ArrowDownRight size={17} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
      <div className="asj-flight" aria-hidden="true"><PaperPlane /></div>
    </figure>
  );
}

export function Cover() {
  const { copy, language } = usePortfolioCopy();
  const lastWords = copy.hero[1].split(" ");
  return (
    <section className="asj-opening" aria-labelledby="portfolio-title">
      <div className="page-shell asj-cover">
        <p className="asj-label">Johan Alvarez <i>/</i> {copy.role}</p>
        <h1 id="portfolio-title" lang={language}>
          <span>{copy.hero[0]}</span>{" "}
          <span>{lastWords[0]} <em className="asj-italic">{lastWords.slice(1).join(" ")}<PencilLine /></em></span>
        </h1>
        <Portrait />
        <p className="asj-lead">{copy.intro}</p>
        <div className="asj-actions">
          <a className="asj-button" href="#selected-work">{copy.work} <ArrowDownRight size={21} aria-hidden="true" /></a>
          <Link className="asj-link" href="/about">{copy.moreAbout} <ArrowUpRight size={18} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
