import "server-only";

import { cache } from "react";
import { neon } from "@neondatabase/serverless";
import { fallbackProjects } from "@/lib/project-fallback";
import { normalizeProject, type Project } from "@/lib/projects";
import { rankProjects } from "@/lib/asjohan/project-relevance";

// Render the public selection in the first response. Reads only. React shares
// the result with page metadata for this request, never across site visitors.
// Match the catalog API's empty-table fallback and honor a filtered empty list.
export const readPortfolio = cache(async (id?: number): Promise<Project[]> => {
  if (id !== undefined && (!Number.isSafeInteger(id) || id < 1)) return [];
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL || process.env.POSTGRES_URL_NON_POOLING;
  if (url) {
    try {
      const sql = neon(url);
      const rows = id === undefined
        ? await sql`SELECT * FROM projects WHERE hidden IS NOT TRUE AND show_on_asjohan IS NOT FALSE
            ORDER BY order_index ASC NULLS LAST, created_at DESC NULLS LAST, id DESC`
        : await sql`SELECT * FROM projects WHERE id = ${id}
            AND hidden IS NOT TRUE AND show_on_asjohan IS NOT FALSE LIMIT 1`;
      if (rows.length) return rankProjects(rows.map(normalizeProject));
      const [anyRow] = await sql`SELECT 1 FROM projects LIMIT 1`;
      if (anyRow) return [];
    } catch {
      console.warn("Using the offline A.S. Johan project catalog.");
    }
  }
  return rankProjects(fallbackProjects("asjohan")
    .filter((project) => !project.hidden && project.show_on_asjohan !== false &&
      (id === undefined || id === project.id))
    .map(normalizeProject));
});
