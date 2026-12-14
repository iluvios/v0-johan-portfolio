import { type NextRequest, NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { fallbackProjects } from "@/lib/project-fallback"
import { cleanCaseStudy, normalizeCaseStudy, normalizeProject } from "@/lib/projects"
import { isAdmin, requireAdmin } from "@/lib/admin-auth"
import { SITE_HEADER, isSiteId, resolveSiteFromHost, type SiteId } from "@/lib/tenant"

function getDatabaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL_NON_POOLING
  )
}

function resolveRequestSite(request: NextRequest): SiteId {
  const querySite = new URL(request.url).searchParams.get("site")
  if (isSiteId(querySite)) return querySite
  const headerSite = request.headers.get(SITE_HEADER)
  if (isSiteId(headerSite)) return headerSite
  return resolveSiteFromHost(request.headers.get("x-forwarded-host") || request.headers.get("host"))
}

function isVisibleForSite(row: { hidden?: boolean | null; show_on_asjohan?: boolean | null; show_on_energymedia?: boolean | null }, site: SiteId): boolean {
  if (row.hidden) return false
  return site === "energymedia" ? row.show_on_energymedia !== false : row.show_on_asjohan !== false
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params
  const id = Number.parseInt(idParam)
  const dbUrl = getDatabaseUrl()
  const site = resolveRequestSite(request)
  const allowAdminBypass = new URL(request.url).searchParams.get("scope") === "all" && isAdmin(request)

  if (!dbUrl) {
    const project = fallbackProjects(site).find((p) => p.id === id)
    if (!project || (!allowAdminBypass && !isVisibleForSite(project, site))) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }
    return NextResponse.json(normalizeProject(project))
  }

  try {
    const sql = neon(dbUrl)
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS show_on_asjohan BOOLEAN DEFAULT true;`.catch(() => {})
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS show_on_energymedia BOOLEAN DEFAULT true;`.catch(() => {})

    const result = await sql`
      SELECT * FROM projects
      WHERE id = ${id}
    `

    if (!result || result.length === 0) {
      // Match the list endpoint. A deleted project must stay deleted.
      if (site === "asjohan") {
        const [anyRow] = await sql`SELECT 1 FROM projects LIMIT 1`
        if (anyRow) return NextResponse.json({ error: "Project not found" }, { status: 404 })
      }
      const fallback = fallbackProjects(site).find((p) => p.id === id)
      if (fallback && (allowAdminBypass || isVisibleForSite(fallback, site))) {
        return NextResponse.json(normalizeProject(fallback))
      }
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    if (!allowAdminBypass && !isVisibleForSite(result[0], site)) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    return NextResponse.json(normalizeProject(result[0]))
  } catch (error) {
    console.warn("Database query error, checking fallback projects:", error)
    const project = fallbackProjects(site).find((p) => p.id === id)
    if (project && (allowAdminBypass || isVisibleForSite(project, site))) {
      return NextResponse.json(normalizeProject(project))
    }
    return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    const { id: idParam } = await params
    const id = Number.parseInt(idParam)
    const project = await request.json()
    const dbUrl = getDatabaseUrl()

    if (!dbUrl) {
      const projects = fallbackProjects(resolveRequestSite(request))
      const index = projects.findIndex((p) => p.id === id)
      if (index >= 0) {
        projects[index] = normalizeProject({
          ...projects[index],
          ...project,
          id,
          updated_at: new Date().toISOString(),
        })
        return NextResponse.json(projects[index])
      }
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const sql = neon(dbUrl)
    // Fields missing from the request keep their stored value (partial updates must not wipe data).
    const tagsArray = Array.isArray(project.tags) ? project.tags : null
    const galleryArray = Array.isArray(project.gallery) ? project.gallery : null
    const featured = typeof project.featured === "boolean" ? project.featured : null
    const hidden = typeof project.hidden === "boolean" ? project.hidden : null
    const showOnAsjohan = typeof project.show_on_asjohan === "boolean" ? project.show_on_asjohan : null
    const showOnEnergymedia = typeof project.show_on_energymedia === "boolean" ? project.show_on_energymedia : null
    const caseStudy = normalizeCaseStudy(project.case_study)
    const caseStudyJson = caseStudy ? JSON.stringify(cleanCaseStudy(caseStudy)) : null
    // The admin sends back the updated_at it loaded. If the project changed since (another tab,
    // another editor, a script), refuse the save instead of silently overwriting the newer version.
    const loadedAt = typeof project.updated_at === "string" ? Date.parse(project.updated_at) : NaN
    let expectedVersion: string | null = null
    if (!Number.isNaN(loadedAt)) {
      const [current] = await sql`SELECT updated_at, updated_at::text AS version FROM projects WHERE id = ${id}`
      if (current && new Date(current.updated_at).getTime() !== loadedAt) {
        return NextResponse.json(
          {
            error:
              "This project was changed somewhere else after you opened it, so your save was blocked to avoid overwriting that change. Reload the page, then make your edit again.",
          },
          { status: 409 },
        )
      }
      expectedVersion = current?.version ?? null
    }

    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS case_study JSONB;`.catch(() => {})
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS hidden BOOLEAN DEFAULT false;`.catch(() => {})
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS show_on_asjohan BOOLEAN DEFAULT true;`.catch(() => {})
    await sql`ALTER TABLE projects ADD COLUMN IF NOT EXISTS show_on_energymedia BOOLEAN DEFAULT true;`.catch(() => {})

    const result = await sql`
      UPDATE projects
      SET title = COALESCE(${project.title}, title),
          client = COALESCE(${project.client}, client),
          impact = COALESCE(${project.impact}, impact),
          description = COALESCE(${project.description}, description),
          image_url = COALESCE(${project.image_url}, image_url),
          category = COALESCE(${project.category}, category),
          tags = COALESCE(${tagsArray}, tags),
          gallery = COALESCE(${galleryArray}, gallery),
          website_url = COALESCE(${project.website_url}, website_url),
          featured = COALESCE(${featured}, featured),
          hidden = COALESCE(${hidden}, hidden),
          show_on_asjohan = COALESCE(${showOnAsjohan}, show_on_asjohan),
          show_on_energymedia = COALESCE(${showOnEnergymedia}, show_on_energymedia),
          case_study = COALESCE(${caseStudyJson}::jsonb, case_study),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ${id}
        AND (${expectedVersion}::text IS NULL OR updated_at::text = ${expectedVersion})
      RETURNING *
    `

    if (!result || result.length === 0) {
      const [exists] = await sql`SELECT 1 FROM projects WHERE id = ${id}`
      if (exists) {
        return NextResponse.json(
          {
            error:
              "This project was changed somewhere else after you opened it, so your save was blocked to avoid overwriting that change. Reload the page, then make your edit again.",
          },
          { status: 409 },
        )
      }
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    return NextResponse.json(normalizeProject(result[0]))
  } catch (error) {
    console.error("Error updating project:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update project" },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAdmin(request)
  if (unauthorized) return unauthorized

  try {
    const { id: idParam } = await params
    const id = Number.parseInt(idParam)
    const dbUrl = getDatabaseUrl()

    if (!dbUrl) {
      const projects = fallbackProjects(resolveRequestSite(request))
      const index = projects.findIndex((p) => p.id === id)
      if (index >= 0) {
        projects.splice(index, 1)
      }
      return NextResponse.json({ success: true })
    }

    const sql = neon(dbUrl)
    await sql`DELETE FROM projects WHERE id = ${id}`
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting project:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete project" },
      { status: 500 }
    )
  }
}
