"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { usePortfolioCopy } from "@/lib/portfolio";
import { useSite } from "@/contexts/site-context";
import { Asterisk } from "./print";

export function Address() {
  const { config } = useSite();
  const { language } = usePortfolioCopy();
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const es = language === "es";
  const label = es ? "Copiar correo" : "Copy email";
  useEffect(() => {
    if (status === "idle") return;
    const timeout = setTimeout(() => setStatus("idle"), 3500);
    return () => clearTimeout(timeout);
  }, [status]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(config.email);
      setStatus("copied");
    } catch {
      setStatus("manual");
    }
  }

  return (
    <div className="asj-email">
      <a href={`mailto:${config.email}`}>{config.email}</a>
      <button type="button" aria-label={label} title={label} onClick={copyEmail}>
        {status === "copied" ? <Check size={19} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      </button>
      <span role="status" aria-live="polite">
        {status === "copied" && (es ? "Correo copiado" : "Email copied")}
        {status === "manual" && (es ? "Selecciona el correo para copiarlo." : "Select the email address to copy it.")}
      </span>
    </div>
  );
}

export function Invitation() {
  const { config } = useSite();
  const { copy } = usePortfolioCopy();
  return (
    <section className="asj-invitation" aria-labelledby="invite-title">
      <Asterisk size={78} />
      <p className="asj-label">{copy.cta}</p>
      <h2 className="asj-heading" id="invite-title">{copy.ctaTitle}</h2>
      <p className="asj-text">{copy.ctaBody}</p>
      <div className="asj-actions">
        <Link className="asj-button" href="/contact">{copy.talk}<ArrowUpRight size={19} aria-hidden="true" /></Link>
        <Address />
        <a className="asj-link" href={config.linkedinUrl} target="_blank" rel="noopener noreferrer">
          LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
