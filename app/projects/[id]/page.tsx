import { AgencyCase } from "@/components/agency/work";
import { projectFor } from "@/lib/agency/content";
import { caseMeta } from "@/lib/agency/metadata";
import { redirect, notFound } from "next/navigation";
import { SITE_CONFIGS } from "@/lib/tenant";
import type { Metadata } from "next";
import { portfolioMetadata } from "@/lib/asjohan/metadata";
import ProjectDetail from "@/components/project-detail";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";
import { readPortfolio } from "@/lib/asjohan/public-projects";
import { personalProject } from "@/lib/asjohan/personal-projects";
import { notes } from "@/lib/asjohan/notes";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = await getServerSite();
  if (site === "energymedia") return caseMeta((await params).id);
  const { id } = await params;
  const [record] = await readPortfolio(Number(id));
  if (!record) notFound();
  const project = personalProject(record, await getServerLanguage());
  const description = (project.impact || project.description || project.title).slice(0, 170);
  return portfolioMetadata({
    path: `/projects/${record.id}`,
    type: "article",
    title: project.title,
    description,
    cover: record.image_url,
  });
}

export default async function ProjectDetailPage({ params }: Props) {
  const { id } = await params;
  if ((await getServerSite()) === "energymedia") {
    const credit = projectFor(id);
    if (credit) return <AgencyCase id={credit.id} />;
    // Older shared links to an individual portfolio entry keep their author credit.
    if (!/^[1-9]\d*$/.test(id) || !(await readPortfolio(Number(id))).length) notFound();
    redirect(SITE_CONFIGS.asjohan.origin + "/projects/" + id);
  }
  const [initial] = await readPortfolio(Number(id));
  if (!initial) notFound();
  const related = notes.find((note) => note.projectId === initial.id);
  const note = related && {
    slug: related.slug,
    en: related.copy.en.title,
    es: related.copy.es.title,
  };
  return <ProjectDetail id={initial.id} initial={initial} note={note} />;
}
