import { type NextRequest, NextResponse } from "next/server"
import { getQuoteImage } from "@/lib/quotes/images"

// Serves a quote picture. Public like the quote link itself: the id is random and only appears
// inside the quote that uses it. Pictures never change, so they cache for a year.

export const runtime = "nodejs"

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const image = await getQuoteImage((await params).id)
  if (!image) return new NextResponse("No encontrada", { status: 404 })
  return new NextResponse(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Robots-Tag": "noindex",
    },
  })
}
