export interface CaseStudyMetric {
  label: string
  value: string
}

export interface CaseStudyTestimonial {
  quote: string
  author: string
  role: string
}

/** Optional story behind a project. Every section renders only when filled. */
export interface CaseStudy {
  /** What I did (Meta Ads, SEO, Web development…), shown as tags on the card and the project page. */
  work: string[]
  year: string
  role: string
  problem: string
  approach: string
  metrics: CaseStudyMetric[]
  learnings: string
  testimonial: CaseStudyTestimonial
}

export interface Project {
  id: number
  title: string
  client: string | null
  impact: string | null
  description: string | null
  image_url: string | null
  category: string | null
  tags: string[]
  gallery: string[]
  website_url: string | null
  featured: boolean
  /** Kept in the admin but left out of the public portfolio, its project page and the sitemap. */
  hidden?: boolean
  /** Whether this project is active on asjohan.com (defaults to true). */
  show_on_asjohan?: boolean
  /** Whether this project is active on energymedia.com.co (defaults to true). */
  show_on_energymedia?: boolean
  case_study: CaseStudy | null
  order_index?: number
  created_at: string
  updated_at: string
}

export function emptyCaseStudy(): CaseStudy {
  return {
    work: [],
    year: "",
    role: "",
    problem: "",
    approach: "",
    metrics: [],
    learnings: "",
    testimonial: { quote: "", author: "", role: "" },
  }
}

function text(value: unknown): string {
  return typeof value === "string" ? value : ""
}

/** Accepts the JSONB value (object or string) and returns a complete, well-typed case study. */
export function normalizeCaseStudy(raw: unknown): CaseStudy | null {
  let value = raw
  if (typeof value === "string") {
    try {
      value = JSON.parse(value)
    } catch {
      return null
    }
  }
  if (!value || typeof value !== "object") return null
  const cs = value as Record<string, any>
  const testimonial = cs.testimonial && typeof cs.testimonial === "object" ? cs.testimonial : {}

  return {
    work: Array.isArray(cs.work) ? cs.work.map(text).filter(Boolean) : [],
    year: text(cs.year),
    role: text(cs.role),
    problem: text(cs.problem),
    approach: text(cs.approach),
    metrics: Array.isArray(cs.metrics)
      ? cs.metrics
          .filter((m: unknown) => m && typeof m === "object")
          .map((m: any) => ({ label: text(m.label), value: text(m.value) }))
      : [],
    learnings: text(cs.learnings),
    testimonial: {
      quote: text(testimonial.quote),
      author: text(testimonial.author),
      role: text(testimonial.role),
    },
  }
}

/** Drops empty rows so half-filled editor entries never reach the public page. */
export function cleanCaseStudy(cs: CaseStudy): CaseStudy {
  return {
    ...cs,
    work: cs.work.map((w) => w.trim()).filter(Boolean),
    metrics: cs.metrics.filter((m) => m.value.trim() && m.label.trim()),
  }
}

export function normalizeProject(raw: any): Project {
  if (!raw) return raw

  let tags: string[] = []
  if (Array.isArray(raw.tags)) {
    tags = raw.tags
  } else if (typeof raw.tags === "string") {
    try {
      const parsed = JSON.parse(raw.tags)
      tags = Array.isArray(parsed) ? parsed : [raw.tags]
    } catch {
      tags = raw.tags
        .replace(/^\{|\}$/g, "")
        .split(",")
        .map((s: string) => s.trim().replace(/^"|"$/g, ""))
        .filter(Boolean)
    }
  }

  let gallery: string[] = []
  if (Array.isArray(raw.gallery)) {
    gallery = raw.gallery
  } else if (typeof raw.gallery === "string") {
    try {
      const parsed = JSON.parse(raw.gallery)
      gallery = Array.isArray(parsed) ? parsed : [raw.gallery]
    } catch {
      gallery = raw.gallery
        .replace(/^\{|\}$/g, "")
        .split(",")
        .map((s: string) => s.trim().replace(/^"|"$/g, ""))
        .filter(Boolean)
    }
  }

  return {
    id: Number(raw.id),
    title: (raw.title || "Untitled Project").trim(),
    client: raw.client || null,
    impact: raw.impact || null,
    description: raw.description || null,
    image_url: raw.image_url || "/placeholder.svg",
    category: raw.category || "General",
    tags,
    gallery,
    website_url: raw.website_url || null,
    featured: Boolean(raw.featured),
    hidden: Boolean(raw.hidden),
    show_on_asjohan: raw.show_on_asjohan !== false,
    show_on_energymedia: raw.show_on_energymedia !== false,
    case_study: normalizeCaseStudy(raw.case_study),
    order_index: raw.order_index !== undefined && raw.order_index !== null ? Number(raw.order_index) : 0,
    created_at: raw.created_at ? new Date(raw.created_at).toISOString() : new Date().toISOString(),
    updated_at: raw.updated_at ? new Date(raw.updated_at).toISOString() : new Date().toISOString(),
  }
}

export interface ProjectQueryOptions {
  site?: "asjohan" | "energymedia"
  includeAll?: boolean
}

// Avoid loading the offline catalog into every browser's initial bundle.
async function fallbackFor(site?: ProjectQueryOptions["site"], includeAll = false) {
  const { fallbackProjects } = await import("./project-fallback")
  return fallbackProjects(site).map(normalizeProject).filter((project) =>
    includeAll || (!project.hidden && (site === "energymedia"
      ? project.show_on_energymedia !== false
      : project.show_on_asjohan !== false)),
  )
}

export async function getProjects(category?: string, options?: ProjectQueryOptions): Promise<Project[]> {
  try {
    const params = new URLSearchParams()
    if (category) {
      params.append("category", category)
    }
    if (options?.site) {
      params.append("site", options.site)
    }
    if (options?.includeAll) {
      params.append("scope", "all")
    }

    const qs = params.toString()
    const response = await fetch(qs ? `/api/projects?${qs}` : "/api/projects")
    if (response.ok) {
      const data = await response.json()
      if (Array.isArray(data)) {
        return data.map(normalizeProject)
      }
    }
  } catch (error) {
    console.warn("Could not fetch projects from API, falling back to default projects:", error)
  }

  // Fallback
  const fallback = await fallbackFor(options?.site, options?.includeAll)
  if (category && category !== "All") {
    return fallback.filter((p) => p.category === category)
  }
  return fallback
}

// Alias for getProjects to match expected export name
export async function getAllProjects(category?: string, options?: ProjectQueryOptions): Promise<Project[]> {
  return getProjects(category, options)
}

export async function getFeaturedProjects(site?: "asjohan" | "energymedia"): Promise<Project[]> {
  try {
    const params = new URLSearchParams({ featured: "true" })
    if (site) params.append("site", site)
    const response = await fetch(`/api/projects?${params.toString()}`)
    if (response.ok) {
      const data = await response.json()
      if (Array.isArray(data)) {
        return data.map(normalizeProject)
      }
    }
  } catch (error) {
    console.warn("Could not fetch featured projects from API, using fallback:", error)
  }

  const visible = await fallbackFor(site)
  const featured = visible.filter((p) => p.featured)
  return featured.length > 0 ? featured : visible.slice(0, 3)
}

export async function getProject(id: number, site?: "asjohan" | "energymedia"): Promise<Project | null> {
  try {
    const qs = site ? `?site=${encodeURIComponent(site)}` : ""
    const response = await fetch(`/api/projects/${id}${qs}`)
    // A 404 is a real answer (deleted or hidden project), not an outage to paper over
    if (response.status === 404) return null
    if (response.ok) {
      const data = await response.json()
      if (data && data.id) {
        return normalizeProject(data)
      }
    }
  } catch (error) {
    console.warn(`Could not fetch project ${id} from API, using fallback:`, error)
  }

  return (await fallbackFor(site)).find((project) => project.id === id) ?? null
}

export async function createProject(project: Omit<Project, "id" | "created_at" | "updated_at">): Promise<Project> {
  try {
    const response = await fetch("/api/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(project),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || "Failed to create project")
    }

    const data = await response.json()
    return normalizeProject(data)
  } catch (error) {
    console.error("Error creating project:", error)
    throw error
  }
}

export async function updateProject(id: number, project: Partial<Project>): Promise<Project> {
  try {
    const response = await fetch(`/api/projects/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(project),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || "Failed to update project")
    }

    const data = await response.json()
    return normalizeProject(data)
  } catch (error) {
    console.error("Error updating project:", error)
    throw error
  }
}

export async function deleteProject(id: number): Promise<void> {
  try {
    const response = await fetch(`/api/projects/${id}`, {
      method: "DELETE",
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || "Failed to delete project")
    }
  } catch (error) {
    console.error("Error deleting project:", error)
    throw error
  }
}

export async function reorderProjects(projectIds: number[]): Promise<void> {
  try {
    const response = await fetch("/api/projects/reorder", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ projectIds }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error || "Failed to reorder projects")
    }
  } catch (error) {
    console.error("Error reordering projects:", error)
    throw error
  }
}
