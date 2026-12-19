import "server-only";

import { cache } from "react";
import { neon } from "@neondatabase/serverless";
import { fallbackProjects } from "@/lib/project-fallback";
import { normalizeProject, type Project } from "@/lib/projects";
import type { SiteId } from "@/lib/tenant";

// Render the public selection in the first response. Reads only. React shares
// the result with page metadata for this request, never across site visitors.
// Match the catalog API's empty-table fallback and honor a filtered empty list.
export const readPublicProjects = cache(async (site: SiteId, id?: number): Promise<Project[]> => {
  if (id !== undefined && (!Number.isSafeInteger(id) || id < 1)) return [];
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL_NON_POOLING;
  if (url) {
    try {
      const sql = neon(url);
      const active = site === "energymedia"
        ? sql`show_on_energymedia IS NOT FALSE`
        : sql`show_on_asjohan IS NOT FALSE`;
      const rows = await sql`
        SELECT * FROM projects WHERE hidden IS NOT TRUE AND ${active}
        ${id === undefined ? sql`` : sql`AND id = ${id}`}
        ORDER BY order_index ASC NULLS LAST, created_at DESC NULLS LAST, id DESC`;
      if (rows.length) return rows.map(normalizeProject);
      const [anyRow] = await sql`SELECT 1 FROM projects LIMIT 1`;
      if (anyRow) return [];
    } catch {
      console.warn(`Using the offline project catalog for ${site}.`);
    }
  }
  return fallbackProjects(site)
    .filter((project) => !project.hidden && project[`show_on_${site}`] !== false &&
      (id === undefined || id === project.id))
    .map(normalizeProject);
});
