import { NextResponse, type NextRequest } from "next/server"
import { getQuoteByToken } from "@/lib/quotes/db"
import { isTableLayout, quoteContentOf, quoteFileName, quotePath } from "@/lib/quotes/model"
import { renderQuotePdf } from "@/lib/quotes/pdf"

// PDF of a quote, rendered on demand so it always matches the latest saved version.
// ?descargar=1 asks the browser to save it; without it the PDF opens inline.

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type Params = { params: Promise<{ token: string }> }

export async function GET(request: NextRequest, { params }: Params) {
  const quote = await getQuoteByToken((await params).token)
  if (!quote) return NextResponse.json({ error: "Not found" }, { status: 404 })

  // Tables, detail sheets and screenshots are printed from the page itself (see QuoteActions).
  if (isTableLayout(quote)) {
    return NextResponse.redirect(new URL(`${quotePath(quote.token)}?imprimir=1`, request.url), 307)
  }

  try {
    const pdf = await renderQuotePdf(quoteContentOf(quote))
    const fileName = quoteFileName(quote)
    const download = request.nextUrl.searchParams.has("descargar")
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${fileName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    })
  } catch (error) {
    console.error("Error rendering quote PDF:", error)
    return NextResponse.json({ error: "No se pudo generar el PDF." }, { status: 500 })
  }
}
