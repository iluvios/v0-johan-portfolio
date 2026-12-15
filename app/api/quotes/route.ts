import { type NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin-auth"
import { createQuote, listQuotes, sanitizeQuote } from "@/lib/quotes/db"

// Quotes are private: listing and creating require an admin session. Clients only reach a
// single quote through its tokenized link (/cotizacion/[token]).

export async function GET(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized
  try {
    return NextResponse.json(await listQuotes())
  } catch (error) {
    console.error("Error loading quotes:", error)
    return NextResponse.json({ error: "No se pudieron cargar las cotizaciones." }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized
  const content = sanitizeQuote(await request.json().catch(() => null))
  try {
    return NextResponse.json(await createQuote(content))
  } catch (error) {
    console.error("Error creating quote:", error)
    return NextResponse.json({ error: "No se pudo crear la cotización." }, { status: 500 })
  }
}
