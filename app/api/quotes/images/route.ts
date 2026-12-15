import { type NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin-auth"
import { MAX_UPLOAD_BYTES, isAcceptedImage, saveQuoteImage } from "@/lib/quotes/images"

// Upload a picture for a quote section (admin only). Expects multipart form data with "file".

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized
  const form = await request.formData().catch(() => null)
  const file = form?.get("file")
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Falta la imagen." }, { status: 400 })
  }
  if (!isAcceptedImage(file.type)) {
    return NextResponse.json({ error: "Usa una imagen PNG, JPG o WebP." }, { status: 400 })
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "La imagen pesa más de 4 MB." }, { status: 400 })
  }
  try {
    const saved = await saveQuoteImage(Buffer.from(await file.arrayBuffer()))
    return NextResponse.json(saved)
  } catch (error) {
    console.error("Error saving quote image:", error)
    return NextResponse.json({ error: "No se pudo guardar la imagen." }, { status: 500 })
  }
}
