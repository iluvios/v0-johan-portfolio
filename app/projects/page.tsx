import { agencySectionMeta } from "@/lib/agency/metadata";
import { AgencyProjects } from "@/components/agency/work";
import type { Metadata } from "next";
import { portfolioMetadata } from "@/lib/asjohan/metadata";
import ProjectBrowser from "@/components/project-browser";
import { readPortfolio } from "@/lib/asjohan/public-projects";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getServerSite();
  if (site === "energymedia") return agencySectionMeta("work");
  const es = (await getServerLanguage()) === "es";
  return portfolioMetadata({
    path: "/projects",
    title: es ? "Proyectos y resultados" : "Projects and results",
    description: es
      ? "Cómo Johan Alvarez prueba anuncios y páginas, automatiza el seguimiento y mide qué campañas generan ventas."
      : "How Johan Alvarez tests ads and landing pages, automates follow-up and measures which campaigns bring in customers.",
  });
}

export default async function ProjectsPage() {
  if ((await getServerSite()) === "energymedia") return <AgencyProjects />;
  const initial = await readPortfolio();
  return <ProjectBrowser initial={initial} />;
}
