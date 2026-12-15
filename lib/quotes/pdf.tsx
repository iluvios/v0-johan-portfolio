import "server-only"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import {
  Document,
  Font,
  Image,
  LinearGradient,
  Page,
  RadialGradient,
  Rect,
  Stop,
  StyleSheet,
  Svg,
  Text,
  View,
  Defs,
  renderToBuffer,
} from "@react-pdf/renderer"
import {
  QUOTE_LABELS,
  formatMoney,
  formatQuoteDate,
  labelLine,
  lineTotal,
  percentLabel,
  quoteTotals,
  splitLines,
  textBlocks,
  type QuoteBilling,
  type QuoteContent,
} from "@/lib/quotes/model"

// The PDF twin of components/quote/quote-paper.tsx (US Letter). Assets in lib/quotes/assets come
// from the Energy Media kit: DM Sans and Bricolage Grotesque as static Latin instances of the
// variable fonts in docs/energy-media/assets/fonts (fontTools instancer), the night signature and
// the six-bar symbol rendered from docs/energy-media/assets/marks with sharp.

const ASSETS = join(process.cwd(), "lib/quotes/assets")

Font.register({
  family: "DM Sans",
  fonts: [
    { src: join(ASSETS, "DMSans-Regular.ttf"), fontWeight: 400 },
    { src: join(ASSETS, "DMSans-Bold.ttf"), fontWeight: 700 },
  ],
})
Font.register({ family: "Bricolage", src: join(ASSETS, "Bricolage-ExtraBold.ttf"), fontWeight: 800 })
// Keep words whole: no hyphenation on the agency's documents.
Font.registerHyphenationCallback((word) => [word])

let images: { logo: Buffer; watermark: Buffer } | null = null
function assets() {
  images ??= {
    logo: readFileSync(join(ASSETS, "signature-night.png")),
    watermark: readFileSync(join(ASSETS, "symbol-watermark.png")),
  }
  return images
}

const C = {
  navy: "#080E1C",
  panel: "#0E1525",
  ink: "#0A1433",
  text: "#4B5567",
  muted: "#6B7589",
  rule: "#E3E8EF",
  accent: "#154CBE",
  azure: "#0086EA",
  cyan: "#63E4F8",
  aqua: "#00FAFE",
  blue: "#3379FA",
  ice: "#EEF2F6",
  body: "#B4BECF",
  slate: "#99A4B8",
}

const PAD = 46
const TOP = 34
const HEAD = 108

const s = StyleSheet.create({
  page: {
    paddingTop: TOP,
    paddingBottom: 44,
    fontFamily: "DM Sans",
    fontSize: 10,
    lineHeight: 1.45,
    color: C.text,
    backgroundColor: "#FFFFFF",
  },
  watermark: { position: "absolute", right: -30, bottom: -26, width: 250 },
  head: {
    marginTop: -TOP,
    minHeight: HEAD,
    paddingVertical: 28,
    paddingHorizontal: PAD,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: C.navy,
  },
  headBg: { position: "absolute", top: 0, left: 0 },
  logo: { width: 148 },
  headMeta: { alignItems: "flex-end", maxWidth: 270 },
  dateline: { color: C.cyan, fontWeight: 700, fontSize: 10.5 },
  subject: { color: "#FFFFFF", fontSize: 10.5, marginTop: 5, textAlign: "right" },
  number: { color: C.slate, fontSize: 8.5, marginTop: 5 },
  body: { paddingHorizontal: PAD, paddingTop: 22 },
  label: {
    color: C.accent,
    fontWeight: 700,
    fontSize: 7.8,
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  to: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    paddingBottom: 8,
    marginBottom: 14,
    borderBottomWidth: 0.75,
    borderBottomColor: C.rule,
    color: C.ink,
    fontSize: 10,
  },
  title: {
    fontFamily: "Bricolage",
    fontWeight: 800,
    fontSize: 21,
    lineHeight: 1.1,
    color: C.ink,
    marginBottom: 8,
  },
  p: { fontSize: 10.5, lineHeight: 1.5, marginBottom: 5 },
  li: { flexDirection: "row", marginBottom: 2 },
  dot: { width: 4.2, height: 4.2, borderRadius: 1.1, backgroundColor: C.azure, marginTop: 5, marginRight: 8 },
  liText: { flex: 1, fontSize: 10.2 },
  scope: { marginTop: 12 },
  item: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 0.75,
    borderBottomColor: C.rule,
  },
  itemName: { color: C.ink, fontWeight: 700, fontSize: 10.8, marginBottom: 3 },
  itemPrice: { width: 130, alignItems: "flex-end", paddingLeft: 16 },
  itemAmount: { color: C.ink, fontWeight: 700, fontSize: 11 },
  small: { color: C.muted, fontSize: 8.5 },
  price: {
    marginTop: 14,
    paddingHorizontal: 18,
    paddingTop: 2,
    paddingBottom: 8,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: C.azure,
    backgroundColor: C.panel,
    color: C.ice,
  },
  priceRow: { flexDirection: "row", alignItems: "flex-end", paddingVertical: 10 },
  priceRowSplit: { borderTopWidth: 0.6, borderTopColor: "#2B3446" },
  priceLabel: { color: C.cyan, fontWeight: 700, fontSize: 7.8, letterSpacing: 0.7, textTransform: "uppercase" },
  period: { width: 110 },
  periodValue: { color: "#FFFFFF", fontWeight: 700, fontSize: 12, marginTop: 3 },
  breakdown: { flex: 1, paddingRight: 22 },
  breakdownRow: { flexDirection: "row", justifyContent: "space-between", color: C.body, fontSize: 9 },
  grand: { width: 150, alignItems: "flex-end", marginLeft: "auto" },
  grandAmount: { fontFamily: "Bricolage", fontWeight: 800, fontSize: 22, color: "#FFFFFF", lineHeight: 1.1, marginTop: 2 },
  grandSuffix: { color: C.body, fontSize: 9 },
  currencyNote: { color: C.slate, fontSize: 7.8, paddingTop: 5, borderTopWidth: 0.6, borderTopColor: "#2B3446" },
  extra: { marginTop: 14 },
  extraTitle: { fontFamily: "Bricolage", fontWeight: 800, fontSize: 14, color: C.ink, marginBottom: 3 },
  extraLine: { fontSize: 10.5, lineHeight: 1.45 },
  bold: { fontWeight: 700, color: C.ink },
  terms: {
    flexDirection: "row",
    marginTop: 16,
    paddingTop: 11,
    borderTopWidth: 0.75,
    borderTopColor: C.rule,
    fontSize: 9.5,
  },
  termsCol: { flex: 1 },
  validity: { marginTop: 8, color: C.muted, fontSize: 8.8 },
  signature: { flexDirection: "row", marginTop: 18 },
  signatureBar: { width: 3, marginRight: 11 },
  signatureName: { color: C.azure, fontWeight: 700, fontSize: 11.5 },
  signatureLine: { fontSize: 9.5, lineHeight: 1.4 },
  // top, not bottom: react-pdf measures `bottom` on fixed text against the whole flow.
  foot: { position: "absolute", top: 760, width: 250, color: C.slate, fontSize: 8 },
})

function Bullets({ items }: { items: string[] }) {
  return (
    <View style={{ marginBottom: 6 }}>
      {items.map((item, i) => (
        <View key={i} style={s.li} wrap={false}>
          <View style={s.dot} />
          <Text style={s.liText}>{item}</Text>
        </View>
      ))}
    </View>
  )
}

function Prose({ text, size }: { text: string; size?: number }) {
  return (
    <View>
      {textBlocks(text).map((block, i) =>
        block.kind === "p" ? (
          <Text key={i} style={[s.p, size ? { fontSize: size } : {}]}>
            {block.text}
          </Text>
        ) : (
          <Bullets key={i} items={block.items} />
        ),
      )}
    </View>
  )
}

export function QuotePdfDocument({ quote }: { quote: QuoteContent }) {
  const t = QUOTE_LABELS[quote.language]
  const { logo, watermark } = assets()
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
  const title = [t.quote, quote.number].filter(Boolean).join(" ")
  const validity = quote.validUntil ? `*${t.validity(formatQuoteDate(quote.validUntil, quote.language))}` : ""

  return (
    <Document title={`${title} · Energy Media`} author={quote.sender.name || "Energy Media"} subject={quote.subject} creator="Energy Media" producer="Energy Media" language={quote.language}>
      <Page size="LETTER" style={s.page}>
        <Image src={{ data: watermark, format: "png" }} style={s.watermark} fixed />

        <View style={s.head}>
          <Svg style={s.headBg} width={612} height={HEAD} viewBox={`0 0 612 ${HEAD}`}>
            <Defs>
              <RadialGradient id="halo" cx="0.8" cy="0.6" r="0.55">
                <Stop offset="0" stopColor={C.azure} stopOpacity={0.24} />
                <Stop offset="1" stopColor={C.azure} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="612" height={String(HEAD)} fill="url(#halo)" />
          </Svg>
          <Image src={{ data: logo, format: "png" }} style={s.logo} />
          <View style={s.headMeta}>
            <Text style={s.dateline}>{[quote.city, date].filter(Boolean).join(", ")}</Text>
            {quote.subject ? (
              <Text style={s.subject}>
                <Text style={{ fontWeight: 700 }}>{t.subject}: </Text>
                {quote.subject}
              </Text>
            ) : null}
            <Text style={s.number}>{quote.number ? `${t.quote} ${t.number} ${quote.number}` : t.quote}</Text>
          </View>
        </View>
        <Svg width={612} height={3} viewBox="0 0 612 3">
          <Defs>
            <LinearGradient id="edge" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={C.aqua} />
              <Stop offset="0.75" stopColor={C.azure} />
              <Stop offset="1" stopColor={C.blue} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="612" height="3" fill="url(#edge)" />
        </Svg>

        <View style={s.body}>
          {to.length > 0 && (
            <View style={s.to}>
              <Text style={[s.label, { marginRight: 8 }]}>{t.to}</Text>
              <Text>{to.join(" · ")}</Text>
            </View>
          )}

          {quote.title ? <Text style={s.title}>{quote.title}</Text> : null}
          {quote.intro ? <Prose text={quote.intro} /> : null}

          {items.length > 0 && (
            <View style={s.scope}>
              <Text style={[s.label, { marginBottom: 2 }]}>{t.included}</Text>
              {items.map((item) => {
                const deliverables = splitLines(item.description)
                return (
                  <View key={item.id} style={s.item} wrap={false}>
                    <View style={{ flex: 1 }}>
                      {item.name ? <Text style={[s.itemName, deliverables.length ? {} : { marginBottom: 0 }]}>{item.name}</Text> : null}
                      {deliverables.length > 0 && <Bullets items={deliverables} />}
                    </View>
                    {showLinePrices && (
                      <View style={s.itemPrice}>
                        {item.quantity !== 1 && (
                          <Text style={s.small}>
                            {item.quantity} × {money(item.unitPrice)}
                          </Text>
                        )}
                        <Text style={s.itemAmount}>{money(lineTotal(item, quote.currency))}</Text>
                        <Text style={s.small}>{item.billing === "monthly" ? t.perMonth : t.once}</Text>
                      </View>
                    )}
                  </View>
                )
              })}
            </View>
          )}

          {groups.length > 0 && (
            <View style={s.price} wrap={false}>
              {groups.map((billing, index) => {
                const g = totals[billing]
                const breakdown = g.discount !== 0 || g.tax !== 0
                return (
                  <View key={billing} style={[s.priceRow, index > 0 ? s.priceRowSplit : {}]}>
                    <View style={s.period}>
                      <Text style={s.priceLabel}>{t.period}</Text>
                      <Text style={s.periodValue}>{billing === "monthly" ? t.monthly : t.once}</Text>
                    </View>
                    <View style={s.breakdown}>
                      {breakdown && (
                        <>
                          <View style={s.breakdownRow}>
                            <Text>{t.subtotal}</Text>
                            <Text>{money(g.subtotal)}</Text>
                          </View>
                          {g.discount !== 0 && (
                            <View style={s.breakdownRow}>
                              <Text>
                                {t.discount} {percentLabel(quote.discountPercent, quote.language)}
                              </Text>
                              <Text>{money(-g.discount)}</Text>
                            </View>
                          )}
                          {g.tax !== 0 && (
                            <View style={s.breakdownRow}>
                              <Text>
                                {t.tax} {percentLabel(quote.taxPercent, quote.language)}
                              </Text>
                              <Text>{money(g.tax)}</Text>
                            </View>
                          )}
                        </>
                      )}
                    </View>
                    <View style={s.grand}>
                      <Text style={s.priceLabel}>{billing === "monthly" ? t.totalMonthly : t.totalOnce}</Text>
                      <Text style={s.grandAmount}>{money(g.total)}</Text>
                      {billing === "monthly" && <Text style={s.grandSuffix}>{t.perMonth}</Text>}
                    </View>
                  </View>
                )
              })}
              <Text style={s.currencyNote}>{t.currencyNote[quote.currency]}</Text>
            </View>
          )}

          {extras.map((extra) => (
            <View key={extra.id} style={s.extra} wrap={false}>
              {extra.title ? <Text style={s.extraTitle}>{extra.title}</Text> : null}
              {splitLines(extra.body).map((line, i) => {
                const { label, rest } = labelLine(line)
                return (
                  <Text key={i} style={s.extraLine}>
                    {label ? <Text style={s.bold}>{label} </Text> : null}
                    {rest}
                  </Text>
                )
              })}
            </View>
          ))}

          {(quote.paymentTerms || conditions.length > 0) && (
            <View style={s.terms}>
              {quote.paymentTerms ? (
                <View style={[s.termsCol, conditions.length ? { marginRight: 24 } : {}]}>
                  <Text style={[s.label, { marginBottom: 5 }]}>{t.paymentTerms}</Text>
                  <Prose text={quote.paymentTerms} size={9.5} />
                  {validity ? <Text style={s.validity}>{validity}</Text> : null}
                </View>
              ) : null}
              {conditions.length > 0 && (
                <View style={s.termsCol}>
                  <Text style={[s.label, { marginBottom: 5 }]}>{t.notes}</Text>
                  <Bullets items={conditions} />
                </View>
              )}
            </View>
          )}

          <View wrap={false}>
            {validity && !quote.paymentTerms ? <Text style={s.validity}>{validity}</Text> : null}

            <View style={s.signature}>
              <View style={s.signatureBar}>
                <View style={{ flex: 1, backgroundColor: C.navy }} />
                <View style={{ flex: 1, backgroundColor: C.azure }} />
                <View style={{ flex: 1, backgroundColor: C.aqua }} />
              </View>
              <View>
                <Text style={s.signatureName}>{quote.sender.name || "Energy Media"}</Text>
                {quote.sender.phone ? (
                  <Text style={s.signatureLine}>
                    <Text style={s.bold}>{t.phone} </Text>
                    {quote.sender.phone}
                  </Text>
                ) : null}
                {quote.sender.email ? <Text style={[s.signatureLine, s.bold]}>{quote.sender.email}</Text> : null}
                <Text style={s.signatureLine}>energymedia.com.co</Text>
              </View>
            </View>
          </View>
        </View>

        <Text
          style={[s.foot, { left: PAD }]}
          fixed
          render={({ totalPages }) => (totalPages > 1 ? `Energy Media · ${title}` : "")}
        />
        <Text
          style={[s.foot, { right: PAD, textAlign: "right" }]}
          fixed
          render={({ pageNumber, totalPages }) => (totalPages > 1 ? `${t.page} ${pageNumber} ${t.of} ${totalPages}` : "")}
        />
      </Page>
    </Document>
  )
}

export function renderQuotePdf(quote: QuoteContent): Promise<Buffer> {
  return renderToBuffer(<QuotePdfDocument quote={quote} />)
}
