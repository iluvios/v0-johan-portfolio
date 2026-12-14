import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { fallbackProjects } from "@/lib/project-fallback"
import { requireAdmin } from "@/lib/admin-auth"

function getDatabaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL_NON_POOLING
  )
}

export async function POST(request: NextRequest) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    const body = await request.json()
    const { projectIds } = body

    if (!Array.isArray(projectIds)) {
      return NextResponse.json({ error: "projectIds must be an array of project IDs" }, { status: 400 })
    }

    const dbUrl = getDatabaseUrl()

    if (!dbUrl) {
      // The admin editor is hosted on the personal site.
      const projects = fallbackProjects()
      const projectMap = new Map(projects.map((p) => [p.id, p]))
      const reordered = []

      for (let i = 0; i < projectIds.length; i++) {
        const p = projectMap.get(projectIds[i])
        if (p) {
          p.order_index = i
          reordered.push(p)
          projectMap.delete(projectIds[i])
        }
      }

      // Append any remaining projects
      for (const remaining of projectMap.values()) {
        reordered.push(remaining)
      }

      projects.length = 0
      projects.push(...reordered)

      return NextResponse.json({ success: true, count: projectIds.length })
    }

    const sql = neon(dbUrl)

    // Ensure order_index column exists in Neon PostgreSQL
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS order_index INTEGER DEFAULT 0;`

    // Batch update order_index for all projects in the list
    for (let index = 0; index < projectIds.length; index++) {
      await sql`
        UPDATE projects 
        SET order_index = ${index}
        WHERE id = ${projectIds[index]}
      `
    }

    return NextResponse.json({ success: true, count: projectIds.length })
  } catch (error) {
    console.error("Error updating project order:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update project order" },
      { status: 500 }
    )
  }
}
