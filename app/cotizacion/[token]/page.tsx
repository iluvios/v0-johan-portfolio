import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { QuoteActions } from "@/components/quote/quote-actions"
import { QuotePaper } from "@/components/quote/quote-paper"
import { getQuoteByToken } from "@/lib/quotes/db"
import {
  QUOTE_LABELS,
  formatQuoteDate,
  isQuoteExpired,
  isTableLayout,
  quoteContentOf,
  quoteFileName,
} from "@/lib/quotes/model"

// Public, tokenized quote link. Works on energymedia.com.co and asjohan.com alike and always
// wears the Energy Media identity. Not indexed: only people who get the link can open it.

export const dynamic = "force-dynamic"

type Props = { params: Promise<{ token: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const quote = await getQuoteByToken((await params).token)
  const robots = { index: false, follow: false }
  const icons = { icon: "/brand/energy/symbol-night.svg", apple: "/brand/energy/symbol-night.png" }
  if (!quote) return { title: { absolute: "Energy Media" }, robots, icons }
  const t = QUOTE_LABELS[quote.language]
  const who = quote.client.company || quote.client.name
  const title = [`${t.quote}${quote.number ? ` ${quote.number}` : ""}`, who].filter(Boolean).join(" · ")
  const description = quote.subject || quote.title || "Energy Media"
  return {
    title: { absolute: `${title} | Energy Media` },
    description,
    robots,
    icons,
    openGraph: { title, description, siteName: "Energy Media", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  }
}

export default async function QuotePage({ params }: Props) {
  const quote = await getQuoteByToken((await params).token)
  if (!quote) notFound()

  const t = QUOTE_LABELS[quote.language]
  const expired = isQuoteExpired(quote)
  const who = quote.client.company || quote.client.name

  return (
    <main className="qt-page" lang={quote.language}>
      <div className="qt-toolbar">
        <p className="qt-toolbar-title">
          <img src="/brand/energy/symbol-night.svg" alt="" width={448} height={248} />
          <span>
            {t.quote}
            {quote.number ? ` ${t.number} ${quote.number}` : ""}
            {who ? <span className="qt-toolbar-who"> · {who}</span> : null}
          </span>
        </p>
        <QuoteActions
          token={quote.token}
          language={quote.language}
          number={quote.number}
          replyTo={quote.sender.email}
          fileName={quoteFileName(quote)}
          printToPdf={isTableLayout(quote)}
        />
      </div>

      {quote.status === "accepted" ? (
        <p className="qt-notice qt-notice-ok">{t.accepted}</p>
      ) : expired ? (
        <p className="qt-notice">{t.expired(formatQuoteDate(quote.validUntil, quote.language))}</p>
      ) : null}

      <QuotePaper quote={quoteContentOf(quote)} />

      <p className="qt-page-foot">Energy Media · energymedia.com.co</p>
    </main>
  )
}
