import { type NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin-auth"
import { deleteQuote, sanitizeQuote, updateQuote } from "@/lib/quotes/db"

type Params = { params: Promise<{ id: string }> }

async function parseId(params: Params["params"]): Promise<number | null> {
  const id = Number.parseInt((await params).id, 10)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

export async function PUT(request: NextRequest, { params }: Params) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized
  const id = await parseId(params)
  if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 })
  const content = sanitizeQuote(await request.json().catch(() => null))
  try {
    const quote = await updateQuote(id, content)
    return quote ? NextResponse.json(quote) : NextResponse.json({ error: "Not found" }, { status: 404 })
  } catch (error) {
    console.error("Error saving quote:", error)
    return NextResponse.json({ error: "No se pudo guardar la cotización." }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized
  const id = await parseId(params)
  if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 })
  try {
    await deleteQuote(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting quote:", error)
    return NextResponse.json({ error: "No se pudo eliminar la cotización." }, { status: 500 })
  }
}
