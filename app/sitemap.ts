import type { MetadataRoute } from "next";
import { projects as agencyProjects } from "@/lib/agency/content";
import { getServerSiteConfig } from "@/lib/tenant-server";
import { readPortfolio } from "@/lib/asjohan/public-projects";
import { availableNotes } from "@/lib/asjohan/notes";
import { INDUSTRY_SLUGS } from "@/lib/agency/industries";

// Domain-aware sitemap: each hostname serves its own canonical URLs and active projects.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const config = await getServerSiteConfig();
  const portfolio = config.id === "asjohan" ? await readPortfolio() : [];
  const basePaths =
    config.id === "energymedia"
      ? [
          "",
          "/industries",
          ...INDUSTRY_SLUGS.map((slug) => `/industries/${slug}`),
          "/services",
          "/projects",
          "/about",
          "/contact",
        ]
      : [
          "",
          "/projects",
          "/about",
          "/contact",
          "/notes",
          ...availableNotes(portfolio).map(({ slug }) => `/notes/${slug}`),
        ];

  const pages = basePaths.map((path) => ({ url: `${config.origin}${path}` }));
  const ids = config.id === "asjohan" ? portfolio.map(({ id }) => id) : agencyProjects.map(({ id }) => id);
  const projects = ids.map((id) => ({
    url: `${config.origin}/projects/${id}`,
  }));
  return [...pages, ...projects];
}
