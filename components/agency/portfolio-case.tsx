"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import CaseStudy from "@/components/case-study";
import ProjectGallery from "@/components/project-gallery";
import { personalProject } from "@/lib/asjohan/personal-projects";
import { safeWebsite, usePortfolioCopy } from "@/lib/portfolio";
import { projectMedia } from "@/lib/project-media";
import type { Project } from "@/lib/projects";
import { useAgency } from "./context";
import { Eyebrow } from "./frame";
import { useMotionPaused } from "./motion";
import { Invite } from "./pricing";

export function AgencyPortfolioCase({ record }: { record: Project }) {
  const { language, t } = useAgency();
  const { copy } = usePortfolioCopy();
  const paused = useMotionPaused();
  const project = personalProject(record, language);
  const study = project.case_study;
  const media = projectMedia(project, language);
  const website = safeWebsite(project.website_url);
  const hasStory = study && (study.metrics.length || study.problem || study.approach || study.learnings);

  return (
    <>
      <article className="em-case-page em-portfolio">
        <div className="em-lead em-space em-wrap em-split">
          <div>
            <Eyebrow>Johan Alvarez{study?.year && ` · ${study.year}`}</Eyebrow>
            <h1>{project.title}</h1>
            {project.impact && <p className="em-deck">{project.impact}</p>}
            {project.description && <p>{project.description}</p>}
            {study?.role && <p className="em-role">{study.role}</p>}
            <div className="em-case-links">
              <a className="em-text-link" href="/projects">
                {t.proof.more}
                <ArrowRight size={19} aria-hidden="true" />
              </a>
              {website && (
                <a className="em-text-link" href={website} target="_blank" rel="noopener noreferrer">
                  {copy.live}
                  <ArrowUpRight size={19} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
          <ProjectGallery title={project.title} images={media} paused={paused} />
        </div>
        {study && hasStory && (
          <div className="em-day em-space">
            <div className="em-wrap">
              <CaseStudy data={study} showTestimonial={false} />
            </div>
          </div>
        )}
      </article>
      <Invite />
    </>
  );
}
