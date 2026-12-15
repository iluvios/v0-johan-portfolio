import "server-only"
import { neon } from "@neondatabase/serverless"
import { getDatabaseUrl, type Sql } from "@/lib/crm-db"
import { isImageId } from "@/lib/quotes/images"
import {
  QUOTE_STATUSES,
  addDaysIso,
  isIsoDate,
  todayIso,
  type Quote,
  type QuoteBilling,
  type QuoteContent,
  type QuoteItem,
} from "@/lib/quotes/model"

// Server-only storage for quotes. One row per quote: the content lives in a JSONB column and
// the public link uses an unguessable token, so a client only ever sees the quote sent to them.

const STATUS_VALUES = QUOTE_STATUSES.map((s) => s.value)

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : ""
}

function longText(value: unknown, max: number): string {
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim().slice(0, max) : ""
}

function amount(value: unknown, min: number, max: number): number {
  const n = typeof value === "number" ? value : Number.parseFloat(String(value ?? ""))
  if (!Number.isFinite(n)) return 0
  return Math.min(max, Math.max(min, n))
}

/** Validates and normalizes a request body into quote content. */
export function sanitizeQuote(body: any): QuoteContent {
  const issueDate = isIsoDate(body?.issueDate) ? body.issueDate : todayIso()
  const items: QuoteItem[] = Array.isArray(body?.items)
    ? body.items.slice(0, 80).map(
        (item: any): QuoteItem => ({
          id: text(item?.id, 32) || Math.random().toString(36).slice(2, 10),
          name: text(item?.name, 300),
          description: longText(item?.description, 4000),
          quantity: amount(item?.quantity, 0, 100000),
          unitPrice: amount(item?.unitPrice, -1e12, 1e12),
          billing: (item?.billing === "monthly" ? "monthly" : "once") as QuoteBilling,
          unit: text(item?.unit, 30),
          group: text(item?.group, 120),
        }),
      )
    : []
  return {
    number: text(body?.number, 40),
    status: STATUS_VALUES.includes(body?.status) ? body.status : "draft",
    language: body?.language === "en" ? "en" : "es",
    currency: body?.currency === "USD" ? "USD" : "COP",
    city: text(body?.city, 80),
    subject: text(body?.subject, 300),
    title: text(body?.title, 300),
    intro: longText(body?.intro, 6000),
    client: {
      name: text(body?.client?.name, 200),
      company: text(body?.client?.company, 200),
      taxId: text(body?.client?.taxId, 60),
      email: text(body?.client?.email, 254),
      phone: text(body?.client?.phone, 60),
    },
    sender: {
      name: text(body?.sender?.name, 200),
      email: text(body?.sender?.email, 254),
      phone: text(body?.sender?.phone, 60),
    },
    issueDate,
    validUntil: isIsoDate(body?.validUntil) ? body.validUntil : addDaysIso(issueDate, 15),
    items,
    extras: Array.isArray(body?.extras)
      ? body.extras.slice(0, 20).map((extra: any) => ({
          id: text(extra?.id, 32) || Math.random().toString(36).slice(2, 10),
          title: text(extra?.title, 200),
          body: longText(extra?.body, 4000),
        }))
      : [],
    sections: Array.isArray(body?.sections)
      ? body.sections.slice(0, 30).map((section: any) => ({
          id: text(section?.id, 32) || Math.random().toString(36).slice(2, 10),
          title: text(section?.title, 200),
          body: longText(section?.body, 8000),
          images: Array.isArray(section?.images)
            ? section.images
                .filter((image: any) => isImageId(image?.id))
                .slice(0, 12)
                .map((image: any) => ({ id: image.id, caption: text(image?.caption, 300) }))
            : [],
        }))
      : [],
    discountPercent: amount(body?.discountPercent, 0, 100),
    taxPercent: amount(body?.taxPercent, 0, 100),
    paymentTerms: longText(body?.paymentTerms, 4000),
    notes: longText(body?.notes, 8000),
  }
}

function rowToQuote(row: any): Quote {
  const content = sanitizeQuote(row.data ?? {})
  return {
    ...content,
    number: row.number ?? content.number,
    status: row.status ?? content.status,
    id: Number(row.id),
    token: row.token,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  }
}

export function newQuoteToken(): string {
  const alphabet = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  const bytes = crypto.getRandomValues(new Uint8Array(14))
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")
}

export function isQuoteToken(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9]{8,40}$/.test(value)
}

function nextNumber(existing: string[], year: string): string {
  const max = existing.reduce((top, number) => {
    const match = new RegExp(`^${year}/(\\d+)$`).exec(number)
    return match ? Math.max(top, Number(match[1])) : top
  }, 0)
  return `${year}/${String(max + 1).padStart(3, "0")}`
}

// ---------- Local fallback (no DATABASE_URL): shared across route and page bundles in dev ----------

const memory = ((globalThis as any).__quotesMemory ??= { rows: [] as Quote[], id: 0 }) as {
  rows: Quote[]
  id: number
}

// ---------- Table ----------

// One setup per process; concurrent first requests share it (parallel CREATE TABLE IF NOT EXISTS
// can still collide in Postgres, so a duplicate error from a racing instance counts as done).
let tableReady: Promise<void> | null = null

async function db(): Promise<Sql | null> {
  const url = getDatabaseUrl()
  if (!url) return null
  const sql = neon(url)
  tableReady ??= (async () => {
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS quotes (
          id SERIAL PRIMARY KEY,
          token TEXT NOT NULL UNIQUE,
          number TEXT NOT NULL DEFAULT '',
          status VARCHAR(20) NOT NULL DEFAULT 'draft',
          data JSONB NOT NULL DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
    } catch (error: any) {
      if (error?.code !== "23505") {
        tableReady = null
        throw error
      }
    }
  })()
  await tableReady
  return sql
}

// ---------- Queries ----------

export async function listQuotes(): Promise<Quote[]> {
  const sql = await db()
  if (!sql) return [...memory.rows].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const rows = (await sql`SELECT * FROM quotes ORDER BY updated_at DESC, id DESC`) as any[]
  return rows.map(rowToQuote)
}

export async function getQuoteByToken(token: string): Promise<Quote | null> {
  if (!isQuoteToken(token)) return null
  const sql = await db()
  if (!sql) return memory.rows.find((q) => q.token === token) ?? null
  const rows = (await sql`SELECT * FROM quotes WHERE token = ${token} LIMIT 1`) as any[]
  return rows[0] ? rowToQuote(rows[0]) : null
}

export async function createQuote(content: QuoteContent): Promise<Quote> {
  const year = content.issueDate.slice(0, 4)
  const sql = await db()
  const token = newQuoteToken()

  if (!sql) {
    const number = content.number || nextNumber(memory.rows.map((q) => q.number), year)
    const at = new Date().toISOString()
    const quote: Quote = { ...content, number, id: ++memory.id, token, createdAt: at, updatedAt: at }
    memory.rows.unshift(quote)
    return quote
  }

  const existing = (await sql`SELECT number FROM quotes WHERE number LIKE ${`${year}/%`}`) as any[]
  const number = content.number || nextNumber(existing.map((r) => String(r.number)), year)
  const data = { ...content, number }
  const rows = (await sql`
    INSERT INTO quotes (token, number, status, data)
    VALUES (${token}, ${number}, ${content.status}, ${JSON.stringify(data)}::jsonb)
    RETURNING *
  `) as any[]
  return rowToQuote(rows[0])
}

export async function updateQuote(id: number, content: QuoteContent): Promise<Quote | null> {
  const sql = await db()
  if (!sql) {
    const index = memory.rows.findIndex((q) => q.id === id)
    if (index < 0) return null
    memory.rows[index] = { ...memory.rows[index], ...content, updatedAt: new Date().toISOString() }
    return memory.rows[index]
  }
  const rows = (await sql`
    UPDATE quotes SET
      number = ${content.number}, status = ${content.status},
      data = ${JSON.stringify(content)}::jsonb, updated_at = NOW()
    WHERE id = ${id}
    RETURNING *
  `) as any[]
  return rows[0] ? rowToQuote(rows[0]) : null
}

export async function deleteQuote(id: number): Promise<void> {
  const sql = await db()
  if (!sql) {
    const index = memory.rows.findIndex((q) => q.id === id)
    if (index >= 0) memory.rows.splice(index, 1)
    return
  }
  await sql`DELETE FROM quotes WHERE id = ${id}`
}
