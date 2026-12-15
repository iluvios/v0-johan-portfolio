"use client"

import { useEffect, useState } from "react"
import { QUOTE_LABELS, quotePdfPath, type QuoteLanguage } from "@/lib/quotes/model"

// Actions on the client's copy of a quote: download the PDF, share the link, reply by email.
// Quotes with detail sheets and screenshots download through the browser's print to PDF, so the
// file matches the page exactly; "?imprimir=1" opens that dialog on arrival.
export function QuoteActions({
  token,
  language,
  number,
  replyTo,
  fileName,
  printToPdf = false,
}: {
  token: string
  language: QuoteLanguage
  number: string
  replyTo: string
  fileName: string
  printToPdf?: boolean
}) {
  const t = QUOTE_LABELS[language]
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!printToPdf || !new URLSearchParams(window.location.search).has("imprimir")) return
    const print = () => setTimeout(() => window.print(), 300)
    if (document.readyState === "complete") print()
    else window.addEventListener("load", print, { once: true })
  }, [printToPdf])

  const share = async () => {
    const url = window.location.href.split("#")[0].split("?")[0]
    const title = `${t.quote} ${number} · Energy Media`
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
        return
      } catch (error) {
        if ((error as Error)?.name === "AbortError") return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    } catch {
      window.prompt(t.share, url)
    }
  }

  return (
    <div className="qt-actions">
      {printToPdf ? (
        <button type="button" className="qt-btn qt-btn-primary" onClick={() => window.print()}>
          <DownloadIcon />
          {t.download}
        </button>
      ) : (
        <a className="qt-btn qt-btn-primary" href={quotePdfPath(token, true)} download={fileName}>
          <DownloadIcon />
          {t.download}
        </a>
      )}
      <button type="button" className="qt-btn" onClick={share} aria-live="polite">
        <ShareIcon />
        {copied ? t.copied : t.share}
      </button>
      {replyTo && (
        <a className="qt-btn" href={`mailto:${replyTo}?subject=${encodeURIComponent(t.replySubject(number))}`}>
          <MailIcon />
          {t.reply}
        </a>
      )}
    </div>
  )
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4v11m0 0 4.5-4.5M12 15l-4.5-4.5M5 19h14" />
    </svg>
  )
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 15V4m0 0L8 8m4-4 4 4M6 12v7h12v-7" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6h16v12H4zM4 7l8 6 8-6" />
    </svg>
  )
}
