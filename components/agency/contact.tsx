"use client";

import { Copy, Check, Mail, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useAgency } from "./context";
import { Eyebrow, Primary } from "./frame";

export default function AgencyContact({ industry }: { industry?: string }) {
  const { t, language, email, booking, whatsapp } = useAgency();
  const { contact: c, offer } = t;
  const [choice, select] = useState(0);
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  useEffect(() => setStatus("idle"), [language, choice]);
  const intro = t.sectors.find((s) => s.slug === industry)?.intro;
  const draft = [intro, c.draft, c.reason + " " + c.options[choice].toLocaleLowerCase(language) + "."]
    .filter(Boolean)
    .join("\n\n");
  const href =
    "mailto:" + email + "?subject=" + encodeURIComponent(c.subject) + "&body=" + encodeURIComponent(draft);
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }
  return (
    <section className="em-contact em-space em-lead">
      <div className="em-wrap em-split">
        <div>
          <Eyebrow>{c.kicker}</Eyebrow>
          <h1>{offer.why}</h1>
          <p className="em-deck">{c.note}</p>
          <a className="em-text-link" href="/services#pricing">
            {c.review}
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>
        <div className="em-draft">
          <h2>{c.topic}</h2>
          <div className="em-options" role="group" aria-label={c.topic}>
            {c.options.map((option, i) => (
              <button type="button" key={i} onClick={() => select(i)} aria-pressed={choice === i}>
                {option}
              </button>
            ))}
          </div>
          <div className="em-draft-text">
            <a className="em-email" href={"mailto:" + email}>
              <Mail aria-hidden="true" size={17} />
              {email}
            </a>
            <p aria-live="polite">{draft}</p>
            <button className="em-copy" type="button" onClick={copy} aria-live="polite">
              {status === "copied" ? (
                <Check size={16} aria-hidden="true" />
              ) : (
                <Copy size={16} aria-hidden="true" />
              )}
              {status === "copied" ? c.copied : c.copy}
            </button>
          </div>
          <p className="em-hint" role="status">
            {status === "manual" ? c.copyHelp : c.hint}
          </p>
          <div className="em-contact-links">
            {booking ? (
              <>
                <Primary href={booking}>{c.book}</Primary>
                <a href={href} className="em-text-link">
                  {c.email}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </>
            ) : (
              <Primary href={href}>{c.email}</Primary>
            )}
            {whatsapp && (
              <a
                className="em-text-link"
                href={"https://wa.me/" + whatsapp + "?text=" + encodeURIComponent(draft)}
              >
                {c.whatsapp}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
