import { AgencyCase } from "@/components/agency/work";
import { projectFor } from "@/lib/agency/content";
import { agencyMeta } from "@/lib/agency/metadata";
import { AgencyPortfolioCase } from "@/components/agency/portfolio-case";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { portfolioMetadata } from "@/lib/asjohan/metadata";
import ProjectDetail from "@/components/project-detail";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";
import { readPublicProjects } from "@/lib/public-projects";
import { personalProject } from "@/lib/asjohan/personal-projects";
import { notes } from "@/lib/asjohan/notes";

type Props = { params: Promise<{ id: string }> };

async function loadProject({ params }: Props) {
  const site = await getServerSite();
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) notFound();
  const [record] = await readPublicProjects(site, Number(id));
  if (!record) notFound();
  return { site, record, report: site === "energymedia" ? projectFor(id) : undefined };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { site, record, report } = await loadProject(props);
  const language = await getServerLanguage();
  const path = `/projects/${record.id}`;
  if (report) return agencyMeta(language, path, report.brand, report[language].result);
  const project = personalProject(record, language);
  const description = (project.impact || project.description || project.title).slice(0, 170);
  if (site === "energymedia") return agencyMeta(language, path, project.title, description);
  return portfolioMetadata({
    path,
    type: "article",
    title: project.title,
    description,
    cover: record.image_url,
  });
}

export default async function ProjectDetailPage(props: Props) {
  const { site, record: initial, report } = await loadProject(props);
  if (report) return <AgencyCase id={report.id} />;
  if (site === "energymedia") return <AgencyPortfolioCase record={initial} />;
  const related = notes.find((note) => note.projectId === initial.id);
  const note = related && {
    slug: related.slug,
    en: related.copy.en.title,
    es: related.copy.es.title,
  };
  return <ProjectDetail id={initial.id} initial={initial} note={note} />;
}
