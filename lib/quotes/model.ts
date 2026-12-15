import { AGENCY_EMAIL } from "@/lib/site"

// Quotes (cotizaciones): shared types, defaults, math and labels. Safe to import on the client,
// the server page and the PDF renderer, so all three show the same numbers.

export type QuoteStatus = "draft" | "sent" | "accepted" | "declined"
export type QuoteCurrency = "COP" | "USD"
export type QuoteLanguage = "es" | "en"
export type QuoteBilling = "once" | "monthly"

export interface QuoteItem {
  id: string
  name: string
  /** One deliverable per line; shown as a list under the item name. */
  description: string
  quantity: number
  unitPrice: number
  billing: QuoteBilling
  /** Shown after the quantity, e.g. "h" or "productos". */
  unit: string
  /** Items sharing a group form one table with its own subtotal on the first page. */
  group: string
}

export interface QuoteClient {
  name: string
  company: string
  taxId: string
  email: string
  phone: string
}

/** A free block under the price, e.g. "Presupuesto de publicidad". */
export interface QuoteExtra {
  id: string
  title: string
  /** One line each; "Label: value" lines show the label in bold. */
  body: string
}

/** A screenshot or picture stored by the system (see lib/quotes/images.ts). */
export interface QuoteImage {
  id: string
  caption: string
}

/** A page after the first one that explains an item, with pictures of the finished work. */
export interface QuoteSection {
  id: string
  title: string
  /** Same rules as the intro: blank lines split paragraphs, "-" lines form a list. */
  body: string
  images: QuoteImage[]
}

export interface QuoteSender {
  name: string
  email: string
  phone: string
}

export interface QuoteContent {
  number: string
  status: QuoteStatus
  language: QuoteLanguage
  currency: QuoteCurrency
  /** City shown before the date, e.g. "Medellín". */
  city: string
  /** "Asunto" line in the header. */
  subject: string
  /** Heading of the document, e.g. "Propuesta administración". */
  title: string
  /** Greeting and context. Blank lines split paragraphs; lines starting with "-" become a list. */
  intro: string
  client: QuoteClient
  sender: QuoteSender
  /** YYYY-MM-DD */
  issueDate: string
  /** YYYY-MM-DD */
  validUntil: string
  items: QuoteItem[]
  extras: QuoteExtra[]
  sections: QuoteSection[]
  discountPercent: number
  taxPercent: number
  paymentTerms: string
  /** One condition per line. */
  notes: string
}

export interface Quote extends QuoteContent {
  id: number
  token: string
  createdAt: string
  updatedAt: string
}

export const QUOTE_STATUSES: { value: QuoteStatus; label: string }[] = [
  { value: "draft", label: "Borrador" },
  { value: "sent", label: "Enviada" },
  { value: "accepted", label: "Aprobada" },
  { value: "declined", label: "No aprobada" },
]

export const QUOTE_DOMAINS = ["energymedia.com.co", "asjohan.com"] as const
export type QuoteDomain = (typeof QUOTE_DOMAINS)[number]

export function quotePath(token: string): string {
  return `/cotizacion/${token}`
}

export function quoteUrl(token: string, domain: QuoteDomain = "energymedia.com.co"): string {
  return `https://${domain}${quotePath(token)}`
}

export function quoteImagePath(id: string): string {
  return `/api/quotes/images/${id}`
}

export function quotePdfPath(token: string, download = false): string {
  return `${quotePath(token)}/pdf${download ? "?descargar=1" : ""}`
}

// ---------- Dates ----------

export function todayIso(): string {
  const now = new Date()
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number)
  const date = new Date(Date.UTC(y, (m || 1) - 1, d || 1))
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
}

export function formatQuoteDate(iso: string, language: QuoteLanguage): string {
  if (!isIsoDate(iso)) return ""
  const [y, m, d] = iso.split("-").map(Number)
  return new Intl.DateTimeFormat(language === "es" ? "es-CO" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)))
}

export function isQuoteExpired(quote: Pick<QuoteContent, "validUntil" | "status">, today = todayIso()): boolean {
  return quote.status !== "accepted" && isIsoDate(quote.validUntil) && quote.validUntil < today
}

// ---------- Money ----------

function roundMoney(value: number, currency: QuoteCurrency): number {
  return currency === "COP" ? Math.round(value) : Math.round(value * 100) / 100
}

export function formatMoney(value: number, currency: QuoteCurrency, language: QuoteLanguage): string {
  const cents = currency === "USD" && !Number.isInteger(value)
  return new Intl.NumberFormat(language === "es" ? "es-CO" : "en-US", {
    style: "currency",
    currency,
    currencyDisplay: currency === "USD" && language === "es" ? "code" : "symbol",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  })
    .format(value)
    .replace(/[  ]/g, " ")
}

export interface QuoteGroupTotals {
  count: number
  subtotal: number
  discount: number
  tax: number
  total: number
}

export function lineTotal(item: Pick<QuoteItem, "quantity" | "unitPrice">, currency: QuoteCurrency): number {
  return roundMoney((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0), currency)
}

function groupTotals(quote: QuoteContent, billing: QuoteBilling): QuoteGroupTotals {
  const items = quote.items.filter((item) => item.billing === billing)
  const subtotal = items.reduce((sum, item) => sum + lineTotal(item, quote.currency), 0)
  const discount = roundMoney((subtotal * (Number(quote.discountPercent) || 0)) / 100, quote.currency)
  const tax = roundMoney(((subtotal - discount) * (Number(quote.taxPercent) || 0)) / 100, quote.currency)
  return { count: items.length, subtotal, discount, tax, total: subtotal - discount + tax }
}

export function quoteTotals(quote: QuoteContent): { once: QuoteGroupTotals; monthly: QuoteGroupTotals } {
  return { once: groupTotals(quote, "once"), monthly: groupTotals(quote, "monthly") }
}

/** Items grouped for the first page tables, in the order each group first appears. */
export interface QuoteItemGroup {
  name: string
  items: QuoteItem[]
  subtotal: number
}

export function quoteItemGroups(quote: QuoteContent): QuoteItemGroup[] {
  const groups: QuoteItemGroup[] = []
  for (const item of quote.items) {
    if (!item.name && !item.description && !item.unitPrice) continue
    const name = item.group.trim()
    let group = groups.find((g) => g.name === name)
    if (!group) groups.push((group = { name, items: [], subtotal: 0 }))
    group.items.push(item)
    group.subtotal += lineTotal(item, quote.currency)
  }
  return groups
}

/** Grouped items, a unit or sections switch the first page to tables and add detail pages. */
export function isTableLayout(quote: QuoteContent): boolean {
  return quote.items.some((item) => item.group.trim() || item.unit.trim()) || quote.sections.length > 0
}

// ---------- Text helpers ----------

export function splitLines(text: string): string[] {
  return (text || "")
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-*•·]\s+)/, "").trim())
    .filter(Boolean)
}

/** Paragraphs split by blank lines; inside each, lines starting with -, * or • form a list. */
export type QuoteBlock = { kind: "p"; text: string } | { kind: "ul"; items: string[] }

export function textBlocks(text: string): QuoteBlock[] {
  const blocks: QuoteBlock[] = []
  for (const chunk of (text || "").replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    let para: string[] = []
    let list: string[] = []
    const flushPara = () => {
      if (para.length) blocks.push({ kind: "p", text: para.join(" ") })
      para = []
    }
    const flushList = () => {
      if (list.length) blocks.push({ kind: "ul", items: list })
      list = []
    }
    for (const raw of chunk.split("\n")) {
      const line = raw.trim()
      if (!line) continue
      const bullet = /^[-*•·]\s+(.*)$/.exec(line)
      if (bullet) {
        flushPara()
        list.push(bullet[1].trim())
      } else {
        flushList()
        para.push(line)
      }
    }
    flushPara()
    flushList()
  }
  return blocks
}

/** "Mínimo: $300.000 al mes" → label "Mínimo:" + rest; plain lines have no label. */
export function labelLine(line: string): { label: string; rest: string } {
  const match = /^([^:]{1,32}:)\s+(.+)$/.exec(line)
  return match ? { label: match[1], rest: match[2] } : { label: "", rest: line }
}

export function percentLabel(value: number, language: QuoteLanguage): string {
  return `${new Intl.NumberFormat(language === "es" ? "es-CO" : "en-US", { maximumFractionDigits: 2 }).format(value)} %`
}

// ---------- Defaults ----------

export function newQuoteItem(billing: QuoteBilling = "once"): QuoteItem {
  return {
    id: Math.random().toString(36).slice(2, 10),
    name: "",
    description: "",
    quantity: 1,
    unitPrice: 0,
    billing,
    unit: "",
    group: "",
  }
}

export function newQuoteSection(): QuoteSection {
  return { id: Math.random().toString(36).slice(2, 10), title: "", body: "", images: [] }
}

export function newQuoteExtra(): QuoteExtra {
  return { id: Math.random().toString(36).slice(2, 10), title: "", body: "" }
}

export const DEFAULT_PAYMENT_TERMS: Record<QuoteLanguage, string> = {
  es: "50 % para iniciar y 50 % contra entrega.",
  en: "50% to start and 50% on delivery.",
}

/** A blank quote. `previous` (the latest quote) carries over who sends it and the usual terms. */
export function newQuoteContent(previous?: QuoteContent | null): QuoteContent {
  const issueDate = todayIso()
  const language = previous?.language ?? "es"
  return {
    number: "",
    status: "draft",
    language,
    currency: previous?.currency ?? "COP",
    city: previous?.city ?? "Medellín",
    subject: "",
    title: "",
    intro: "",
    client: { name: "", company: "", taxId: "", email: "", phone: "" },
    sender: previous?.sender ?? { name: "Johan Alvarez", email: AGENCY_EMAIL, phone: "" },
    issueDate,
    validUntil: addDaysIso(issueDate, 15),
    items: [newQuoteItem()],
    extras: [],
    sections: [],
    discountPercent: 0,
    taxPercent: previous?.taxPercent ?? 0,
    paymentTerms: previous?.paymentTerms ?? DEFAULT_PAYMENT_TERMS[language],
    notes: previous?.notes ?? "",
  }
}

export function quoteContentOf(quote: Quote | QuoteContent): QuoteContent {
  const { id: _id, token: _token, createdAt: _c, updatedAt: _u, ...content } = quote as Quote
  return content
}

export function quoteFileName(quote: Pick<QuoteContent, "number" | "client" | "language">): string {
  const word = quote.language === "es" ? "Cotizacion" : "Quote"
  const who = quote.client.company || quote.client.name
  const raw = [`Energy Media ${word}`, quote.number, who].filter(Boolean).join(" ")
  const ascii = raw.normalize("NFD").replace(/[̀-ͯ]/g, "")
  return `${ascii.replace(/[^A-Za-z0-9 ._]+/g, "_").replace(/\s+/g, " ").trim()}.pdf`
}

// ---------- Labels ----------

export const QUOTE_LABELS = {
  es: {
    quote: "Cotización",
    number: "N.º",
    subject: "Asunto",
    to: "Para",
    included: "Lo que incluye",
    phone: "Móvil",
    validity: (date: string) => `Esta cotización es válida hasta el ${date}.`,
    for: "Preparada para",
    from: "Preparada por",
    taxId: "NIT / CC",
    issued: "Fecha",
    validUntil: "Válida hasta",
    concept: "Concepto",
    qty: "Cant.",
    unitPrice: "Valor unitario",
    amount: "Valor",
    once: "Pago único",
    monthly: "Mensual",
    period: "Periodo",
    perMonth: "al mes",
    subtotal: "Subtotal",
    discount: "Descuento",
    tax: "IVA",
    totalOnce: "Inversión",
    totalMonthly: "Mensualidad",
    total: "Total",
    paymentTerms: "Forma de pago",
    notes: "Condiciones",
    currencyNote: { COP: "Valores en pesos colombianos (COP).", USD: "Valores en dólares estadounidenses (USD)." },
    download: "Descargar PDF",
    share: "Compartir",
    copied: "Link copiado",
    reply: "Responder",
    expired: (date: string) => `Esta cotización venció el ${date}. Escríbenos y la actualizamos.`,
    accepted: "Cotización aprobada. Gracias por confiar en nosotros.",
    replySubject: (number: string) => `Cotización ${number}`,
    page: "Página",
    of: "de",
    detail: "Detalle",
    groupSubtotal: "Subtotal",
  },
  en: {
    quote: "Quote",
    number: "No.",
    subject: "Subject",
    to: "For",
    included: "What is included",
    phone: "Mobile",
    validity: (date: string) => `This quote is valid until ${date}.`,
    for: "Prepared for",
    from: "Prepared by",
    taxId: "Tax ID",
    issued: "Date",
    validUntil: "Valid until",
    concept: "Item",
    qty: "Qty",
    unitPrice: "Unit price",
    amount: "Amount",
    once: "One time",
    monthly: "Monthly",
    period: "Billing",
    perMonth: "per month",
    subtotal: "Subtotal",
    discount: "Discount",
    tax: "Tax",
    totalOnce: "Investment",
    totalMonthly: "Monthly fee",
    total: "Total",
    paymentTerms: "Payment terms",
    notes: "Terms",
    currencyNote: { COP: "Amounts in Colombian pesos (COP).", USD: "Amounts in US dollars (USD)." },
    download: "Download PDF",
    share: "Share",
    copied: "Link copied",
    reply: "Reply",
    expired: (date: string) => `This quote expired on ${date}. Write to us and we will update it.`,
    accepted: "Quote approved. Thank you for your trust.",
    replySubject: (number: string) => `Quote ${number}`,
    page: "Page",
    of: "of",
    detail: "Detail",
    groupSubtotal: "Subtotal",
  },
} as const

export type QuoteLabels = (typeof QUOTE_LABELS)[QuoteLanguage]
