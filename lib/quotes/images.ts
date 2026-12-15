import "server-only"
import { neon } from "@neondatabase/serverless"
import { getDatabaseUrl, type Sql } from "@/lib/crm-db"

// Pictures for quote sections (screenshots of finished work). They live in the same database as
// the quotes, so a quote and its pictures stay together inside the Energy Media system. Uploads
// are normalized to WebP no wider than 1800 px; ids are random, so only a quote that links one
// can show it.

export interface StoredQuoteImage {
  id: string
  mime: string
  data: Buffer
  width: number
  height: number
}

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024
const ACCEPTED = ["image/png", "image/jpeg", "image/webp"]

export function isImageId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9]{16,40}$/.test(value)
}

function newImageId(): string {
  const alphabet = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  const bytes = crypto.getRandomValues(new Uint8Array(20))
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")
}

const memory = ((globalThis as any).__quoteImagesMemory ??= new Map<string, StoredQuoteImage>()) as Map<
  string,
  StoredQuoteImage
>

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
        CREATE TABLE IF NOT EXISTS quote_images (
          id TEXT PRIMARY KEY,
          mime TEXT NOT NULL,
          width INTEGER NOT NULL DEFAULT 0,
          height INTEGER NOT NULL DEFAULT 0,
          data TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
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

export function isAcceptedImage(mime: string): boolean {
  return ACCEPTED.includes(mime)
}

/** Normalizes an uploaded picture and stores it; returns its id and size. */
export async function saveQuoteImage(input: Buffer): Promise<{ id: string; width: number; height: number }> {
  const sharp = (await import("sharp")).default
  const { data, info } = await sharp(input)
    .rotate()
    .resize({ width: 1800, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true })
  const image: StoredQuoteImage = { id: newImageId(), mime: "image/webp", data, width: info.width, height: info.height }
  const sql = await db()
  if (!sql) {
    memory.set(image.id, image)
  } else {
    await sql`
      INSERT INTO quote_images (id, mime, width, height, data)
      VALUES (${image.id}, ${image.mime}, ${image.width}, ${image.height}, ${data.toString("base64")})
    `
  }
  return { id: image.id, width: image.width, height: image.height }
}

export async function getQuoteImage(id: string): Promise<StoredQuoteImage | null> {
  if (!isImageId(id)) return null
  const sql = await db()
  if (!sql) return memory.get(id) ?? null
  const rows = (await sql`SELECT id, mime, width, height, data FROM quote_images WHERE id = ${id} LIMIT 1`) as any[]
  const row = rows[0]
  if (!row) return null
  return { id: row.id, mime: row.mime, width: row.width, height: row.height, data: Buffer.from(row.data, "base64") }
}
