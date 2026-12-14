"use client";

import Link from "next/link";
import type { Project } from "@/lib/projects";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { GlowButton } from "@/components/ui/glow-button";
import { Separator } from "@/components/ui/separator";
import { useProject, usePortfolioCopy, safeWebsite } from "@/lib/portfolio";
import { personalProject } from "@/lib/asjohan/personal-projects";
import { useSite } from "@/contexts/site-context";
import { growthStories } from "@/lib/asjohan/growth-stories";
import { projectMedia } from "@/lib/project-media";
import { Workflow } from "@/components/asjohan/workflow";
import {
  ContentLoading,
  ContentEmpty,
  MissingContent,
  Eyebrow,
  Result,
} from "@/components/portfolio-ui";
import ProjectGallery from "@/components/project-gallery";
import CaseStudy from "@/components/case-study";
import { Reveal } from "@/components/portfolio-motion";

type DetailProps = {
  id: number;
  initial?: Project;
  note?: { slug: string; en: string; es: string };
};

export default function ProjectDetail({ id, initial, note }: DetailProps) {
  const { copy, categoryName, language } = usePortfolioCopy();
  const { isAgency } = useSite();
  const { data: record, isLoading, error, mutate } = useProject(id, initial);
  if (isLoading)
    return (
      <div className="page-shell section min-h-screen">
        <ContentLoading detail />
      </div>
    );
  if (error)
    return (
      <div className="page-shell section">
        <ContentEmpty error onReset={() => mutate()} />
      </div>
    );
  if (!record) return <MissingContent kind="project" />;
  const story = !isAgency && growthStories.find((entry) => entry.id === record.id);
  const project = isAgency ? record : personalProject(record, language);
  const images = projectMedia(project, isAgency ? undefined : language);
  const website = safeWebsite(project.website_url);
  const work = project.case_study?.work ?? [];
  const sectionLabel = project.category && categoryName(project.category);
  const facts = [
    { label: copy.client, value: project.client },
    { label: copy.caseStudy.year, value: project.case_study?.year },
    { label: copy.caseStudy.role, value: project.case_study?.role },
    { label: copy.workDone, value: !isAgency ? work.join(" · ") : undefined },
  ].filter((fact): fact is { label: string; value: string } =>
    Boolean(fact.value?.trim()),
  );
  return (
    <div className="page-shell">
      {isAgency ? (
        <header className="detail-intro">
          <Link href="/projects" className="text-link">
            <ArrowLeft size={16} aria-hidden="true" />
            {copy.backWork}
          </Link>
          {sectionLabel && <Eyebrow>{sectionLabel}</Eyebrow>}
          <h1 className="detail-title">{project.title}</h1>
          {project.impact && <p className="page-description">{project.impact}</p>}
          {work.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label={copy.workDone}>
              {work.map((item) => (
                <li key={item}>
                  <Badge variant="tag">{item}</Badge>
                </li>
              ))}
            </ul>
          )}
          {website && (
            <GlowButton variant="outline" asChild>
              <a href={website} target="_blank" rel="noopener noreferrer">
                {copy.live}
                <ArrowUpRight data-icon="inline-end" />
              </a>
            </GlowButton>
          )}
        </header>
      ) : (
        <header className="asj-case">
          <div className="asj-case-links">
            <Link href="/projects" className="asj-link">
              <ArrowLeft size={16} aria-hidden="true" />
              {language === "es" ? "Proyectos" : "Projects"}
            </Link>
            {website && (
              <a className="asj-link" href={website} target="_blank" rel="noopener noreferrer">
                {copy.live} <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
          <div className="asj-case-lead">
            <div>
              {(story || sectionLabel) && (
                <p className="asj-label">{story ? story.copy[language].role : sectionLabel}</p>
              )}
              <h1 className="asj-heading">{project.title}</h1>
            </div>
            {project.impact && (
              <p className="asj-case-result"><Result text={project.impact} /></p>
            )}
          </div>
        </header>
      )}
      <div id="project-media">
        <ProjectGallery key={project.id} title={project.title} images={images} />
      </div>
      <Reveal>
        <section className="detail-content">
          {(story || project.description || isAgency) && (
            <div className="flex max-w-2xl flex-col gap-5">
              <h2 className="text-3xl font-medium">
                {story ? story.copy[language].title : copy.overview}
              </h2>
              {project.description && (
                <p className="detail-summary">{project.description}</p>
              )}
            </div>
          )}
          {facts.length > 0 && (
            <dl className="flex min-w-48 max-w-sm flex-col gap-5">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-sm text-muted-foreground">{fact.label}</dt>
                  <dd className="mt-1 text-base">{fact.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      </Reveal>
      {story && <Workflow project={project} />}
      {project.case_study && <CaseStudy data={project.case_study} />}
      {project.tags.length > 0 && (!story || project.tags.some((tag) => !work.includes(tag))) && (
        <section className="flex flex-col gap-5 pb-12">
          <h2 className="text-2xl font-medium">{copy.skills}</h2>
          {isAgency ? (
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <Badge key={tag} variant="tag">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : (
            <ul className="asj-case-tools">
              {project.tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}
        </section>
      )}
      {note && !isAgency && (
        <aside className="asj-case-note">
          <p className="asj-label">{language === "es" ? "Notas de este proyecto" : "Field notes"}</p>
          <Link className="asj-link" href={`/notes/${note.slug}`}>
            {note[language]} <ArrowUpRight aria-hidden="true" size={22} />
          </Link>
        </aside>
      )}
      <Separator />
      <div className="flex flex-wrap items-center justify-between gap-4 py-8">
        <Link href="/projects" className="text-link">
          <ArrowLeft size={16} aria-hidden="true" />
          {copy.allWork}
        </Link>
        <Link href="/contact" className="text-link">
          {copy.talk}
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
