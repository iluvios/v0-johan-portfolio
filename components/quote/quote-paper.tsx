import "./quote.css"
import {
  QUOTE_LABELS,
  formatMoney,
  formatQuoteDate,
  isTableLayout,
  labelLine,
  lineTotal,
  percentLabel,
  quoteImagePath,
  quoteItemGroups,
  quoteTotals,
  splitLines,
  textBlocks,
  type QuoteBilling,
  type QuoteContent,
  type QuoteItemGroup,
  type QuoteLabels,
  type QuoteSection,
} from "@/lib/quotes/model"

// The quote as a document. The public link, the admin preview and print render this, and
// lib/quotes/pdf.tsx draws the same layout for the PDF. It follows the agency's letter format
// (navy band with date and subject, greeting, what is included, price, extras, signature) in the
// Energy Media identity: night signature, aqua to blue edge light, Bricolage Grotesque for display,
// DM Sans for reading, one edge-lit panel for the price and the six bars as a quiet watermark.
// Quotes with item groups or sections use tables on the first page and add one detail sheet per
// section, each with screenshots of the finished work; in print every sheet starts a new page.

export function QuotePaper({ quote }: { quote: QuoteContent }) {
  const t = QUOTE_LABELS[quote.language]
  const totals = quoteTotals(quote)
  const groups = (["once", "monthly"] as QuoteBilling[]).filter((billing) => totals[billing].count > 0)
  const money = (value: number) => formatMoney(value, quote.currency, quote.language)
  const items = quote.items.filter((item) => item.name || item.description || item.unitPrice)
  const showLinePrices = items.length > 1
  const conditions = splitLines(quote.notes)
  const extras = quote.extras.filter((extra) => extra.title || extra.body)
  const date = formatQuoteDate(quote.issueDate, quote.language)
  const client = quote.client
  const to = [client.name, client.company, client.taxId ? `${t.taxId} ${client.taxId}` : ""].filter(Boolean)
  const validity = quote.validUntil ? `*${t.validity(formatQuoteDate(quote.validUntil, quote.language))}` : ""
  const table = isTableLayout(quote)
  const sections = quote.sections.filter((section) => section.title || section.body || section.images.length)

  return (
    <div className="qt-frame">
      <article className="qt-paper" lang={quote.language} data-layout={table ? "table" : undefined}>
        <header className="qt-head">
          <img className="qt-logo" src="/brand/energy/signature-night.svg" alt="Energy Media" width={944} height={248} />
          <div className="qt-head-meta">
            <p className="qt-dateline">{[quote.city, date].filter(Boolean).join(", ")}</p>
            {quote.subject && (
              <p className="qt-subject">
                <b>{t.subject}:</b> {quote.subject}
              </p>
            )}
            <p className="qt-number">
              {t.quote}
              {quote.number ? ` ${t.number} ${quote.number}` : ""}
            </p>
          </div>
        </header>
        <div className="qt-edge" aria-hidden="true" />

        <div className="qt-body">
          {to.length > 0 && (
            <p className="qt-to">
              <span className="qt-label">{t.to}</span>
              {to.join(" · ")}
            </p>
          )}

          {quote.title && <h1 className="qt-title">{quote.title}</h1>}
          {quote.intro && <Prose text={quote.intro} />}

          {items.length > 0 && table && (
            <ItemTables groups={quoteItemGroups(quote)} quote={quote} t={t} money={money} />
          )}

          {items.length > 0 && !table && (
            <section className="qt-scope">
              <h2 className="qt-label">{t.included}</h2>
              {items.map((item) => {
                const deliverables = splitLines(item.description)
                return (
                  <div key={item.id} className="qt-item" data-priced={showLinePrices || undefined}>
                    <div className="qt-item-text">
                      {item.name && <h3>{item.name}</h3>}
                      {deliverables.length > 0 && (
                        <ul>
                          {deliverables.map((line, i) => (
                            <li key={i}>{line}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    {showLinePrices && (
                      <div className="qt-item-price">
                        {item.quantity !== 1 && (
                          <small>
                            {formatQty(item.quantity, quote.language)} × {money(item.unitPrice)}
                          </small>
                        )}
                        <strong>{money(lineTotal(item, quote.currency))}</strong>
                        <small>{item.billing === "monthly" ? t.perMonth : t.once}</small>
                      </div>
                    )}
                  </div>
                )
              })}
            </section>
          )}

          {groups.length > 0 && (
            <section className="qt-price">
              {groups.map((billing) => {
                const g = totals[billing]
                const breakdown = g.discount !== 0 || g.tax !== 0
                return (
                  <div key={billing} className="qt-price-row">
                    <div className="qt-period">
                      <span className="qt-label">{t.period}</span>
                      <strong>{billing === "monthly" ? t.monthly : t.once}</strong>
                    </div>
                    {breakdown && (
                      <dl className="qt-breakdown">
                        <div>
                          <dt>{t.subtotal}</dt>
                          <dd>{money(g.subtotal)}</dd>
                        </div>
                        {g.discount !== 0 && (
                          <div>
                            <dt>
                              {t.discount} {percentLabel(quote.discountPercent, quote.language)}
                            </dt>
                            <dd>{money(-g.discount)}</dd>
                          </div>
                        )}
                        {g.tax !== 0 && (
                          <div>
                            <dt>
                              {t.tax} {percentLabel(quote.taxPercent, quote.language)}
                            </dt>
                            <dd>{money(g.tax)}</dd>
                          </div>
                        )}
                      </dl>
                    )}
                    <div className="qt-grand">
                      <span className="qt-label">{billing === "monthly" ? t.totalMonthly : t.totalOnce}</span>
                      <strong>{money(g.total)}</strong>
                      {billing === "monthly" && <small>{t.perMonth}</small>}
                    </div>
                  </div>
                )
              })}
              <p className="qt-currency-note">{t.currencyNote[quote.currency]}</p>
            </section>
          )}

          {extras.map((extra) => (
            <section key={extra.id} className="qt-extra">
              {extra.title && <h2>{extra.title}</h2>}
              {splitLines(extra.body).map((line, i) => {
                const { label, rest } = labelLine(line)
                return (
                  <p key={i}>
                    {label && <b>{label} </b>}
                    {rest}
                  </p>
                )
              })}
            </section>
          ))}

          {(quote.paymentTerms || conditions.length > 0) && (
            <section className="qt-terms">
              {quote.paymentTerms && (
                <div>
                  <h2 className="qt-label">{t.paymentTerms}</h2>
                  <Prose text={quote.paymentTerms} />
                  {validity && <p className="qt-validity">{validity}</p>}
                </div>
              )}
              {conditions.length > 0 && (
                <div>
                  <h2 className="qt-label">{t.notes}</h2>
                  <ul>
                    {conditions.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {validity && !quote.paymentTerms && <p className="qt-validity qt-validity-alone">{validity}</p>}

          <div className="qt-signature">
            <span className="qt-signature-bar" aria-hidden="true" />
            <div>
              <strong>{quote.sender.name || "Energy Media"}</strong>
              {quote.sender.phone && (
                <span>
                  <b>{t.phone}</b> {quote.sender.phone}
                </span>
              )}
              {quote.sender.email && <span className="qt-signature-mail">{quote.sender.email}</span>}
              <span>energymedia.com.co</span>
            </div>
          </div>
        </div>

        <svg className="qt-watermark" viewBox="0 0 448 248" aria-hidden="true">
          <g transform="matrix(1 0 -.094 1 35 16)">
            <rect x="0" y="0" width="172" height="60" rx="17" />
            <rect x="0" y="76" width="172" height="60" rx="17" />
            <rect x="0" y="152" width="172" height="60" rx="17" />
            <rect x="188" y="0" width="60" height="212" rx="17" />
            <rect x="264" y="0" width="60" height="212" rx="17" />
            <rect x="340" y="0" width="60" height="212" rx="17" />
          </g>
        </svg>
      </article>

      {sections.map((section, index) => (
        <SectionSheet
          key={section.id}
          section={section}
          index={index}
          count={sections.length}
          heading={`${t.quote}${quote.number ? ` ${t.number} ${quote.number}` : ""}`}
          t={t}
          lang={quote.language}
        />
      ))}
    </div>
  )
}

function ItemTables({
  groups,
  quote,
  t,
  money,
}: {
  groups: QuoteItemGroup[]
  quote: QuoteContent
  t: QuoteLabels
  money: (value: number) => string
}) {
  return (
    <section className="qt-tables">
      {groups.map((group) => (
        <table key={group.name || "items"} className="qt-table">
          {group.name && <caption>{group.name}</caption>}
          <thead>
            <tr>
              <th scope="col">{t.concept}</th>
              <th scope="col" className="qt-num">
                {t.qty}
              </th>
              <th scope="col" className="qt-num">
                {t.unitPrice}
              </th>
              <th scope="col" className="qt-num">
                {t.amount}
              </th>
            </tr>
          </thead>
          <tbody>
            {group.items.map((item) => {
              const detail = splitLines(item.description).join(" · ")
              return (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                    {detail && <small>{detail}</small>}
                  </td>
                  <td className="qt-num">
                    {formatQty(item.quantity, quote.language)}
                    {item.unit ? ` ${item.unit}` : ""}
                  </td>
                  <td className="qt-num">{money(item.unitPrice)}</td>
                  <td className="qt-num">
                    <b>{money(lineTotal(item, quote.currency))}</b>
                    {item.billing === "monthly" && <small>{t.perMonth}</small>}
                  </td>
                </tr>
              )
            })}
          </tbody>
          {groups.length > 1 && (
            <tfoot>
              <tr>
                <td colSpan={3}>
                  {t.groupSubtotal}
                  {group.name ? ` · ${group.name}` : ""}
                </td>
                <td className="qt-num">{money(group.subtotal)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      ))}
    </section>
  )
}

function SectionSheet({
  section,
  index,
  count,
  heading,
  t,
  lang,
}: {
  section: QuoteSection
  index: number
  count: number
  heading: string
  t: QuoteLabels
  lang: string
}) {
  // One picture goes full width; two sit side by side; three or more lead with the first.
  const pair = section.images.length === 2
  const lead = pair ? undefined : section.images[0]
  const rest = pair ? section.images : section.images.slice(1)
  return (
    <article className="qt-paper qt-sheet" lang={lang}>
      <header className="qt-mini">
        <img src="/brand/energy/signature-night.svg" alt="Energy Media" width={944} height={248} />
        <span>
          {heading} · {t.detail} {index + 1} {t.of} {count}
        </span>
      </header>
      <div className="qt-edge" aria-hidden="true" />
      <div className="qt-body">
        <p className="qt-label">
          {t.detail} {index + 1}
        </p>
        {section.title && <h2 className="qt-section-title">{section.title}</h2>}
        {section.body && <Prose text={section.body} />}
        {section.images.length > 0 && (
          <div className="qt-shots">
            {lead && <Shot image={lead} fallback={section.title} lead />}
            {rest.length > 0 && (
              <div className="qt-shots-grid">
                {rest.map((image) => (
                  <Shot key={image.id} image={image} fallback={section.title} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

function Shot({ image, fallback, lead }: { image: QuoteSection["images"][number]; fallback: string; lead?: boolean }) {
  return (
    <figure className="qt-shot" data-lead={lead || undefined}>
      <img src={quoteImagePath(image.id)} alt={image.caption || fallback} />
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  )
}

function Prose({ text }: { text: string }) {
  return (
    <div className="qt-prose">
      {textBlocks(text).map((block, i) =>
        block.kind === "p" ? (
          <p key={i}>{block.text}</p>
        ) : (
          <ul key={i}>
            {block.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        ),
      )}
    </div>
  )
}

function formatQty(value: number, language: QuoteContent["language"]): string {
  return new Intl.NumberFormat(language === "es" ? "es-CO" : "en-US", { maximumFractionDigits: 2 }).format(value)
}
