"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { usePortfolioCopy } from "@/lib/portfolio";
import { ContactInvitation } from "@/components/portfolio-ui";
import type { Note } from "@/lib/asjohan/notes";
import type { Project } from "@/lib/projects";
import { originalFor, revyPeriods } from "@/lib/asjohan/workflows";
import { Original } from "./original";
import { Asterisk } from "./print";

export function NoteList({ entries }: { entries: Note[] }) {
  const { language } = usePortfolioCopy();
  const es = language === "es";
  return (
    <section className="asj-section page-shell asj-notes" aria-labelledby="note-list">
      <div className="asj-heading-row">
        <div>
          <p className="asj-label">{es ? "Notas de Johan" : "Johan’s notes"}</p>
          <h1 className="asj-heading" id="note-list">
            {es ? "Lo que voy " : "What I’m "}<em>{es ? "aprendiendo." : "learning."}</em>
          </h1>
        </div>
      </div>
      <ol>
        {entries.map(({ slug, copy, year, source }) => (
          <li key={slug}>
            <Link href={`/notes/${slug}`}>
              <span className="asj-label">{copy[language].topic}</span>
              <span className="asj-note-name">{copy[language].title}</span>
              <span className="asj-note-credit">{source} / {year}</span>
              <ArrowUpRight aria-hidden="true" size={32} />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}


export function RevyReports({ project }: { project: Project }) {
  const { language } = usePortfolioCopy();
  const heading = language === "es" ? "Costo por registro en Meta" : "Cost per signup on Meta";
  return (
    <figure className="asj-reports">
      <figcaption className="asj-label">{heading}</figcaption>
      {revyPeriods.map((item) => {
        const [period, value] = item[language];
        const src = originalFor(project, item);
        return (
          <div key={period}>
            <span>{period}</span>
            <strong>{value}</strong>
            {src && <Original src={src} title={project.title} caption={`${heading} · ${period}`} />}
          </div>
        );
      })}
    </figure>
  );
}

export function NotePage({ note, project }: { note: Note; project?: Project }) {
  const { language, copy } = usePortfolioCopy();
  const { topic, title, lead, paragraphs, takeaway } = note.copy[language];
  const es = language === "es";
  return (
    <div className="page-shell">
      <article className="asj-note">
        <Link className="asj-link" href="/notes"><ArrowLeft size={17} aria-hidden="true" />{es ? "Todas las notas" : "All notes"}</Link>
        <p className="asj-label">{topic} / {note.source} / {note.year}</p>
        <h1 className="asj-heading">{title}</h1>
        <div className="asj-column">
          <p>{lead}</p>
          {paragraphs.map((text, index) => <p key={index}>{text}</p>)}
          {project?.id === 50 && <RevyReports project={project} />}
          <p className="asj-takeaway"><Asterisk size={32} />{takeaway}</p>
          <div className="asj-note-sign">
            <b>Johan Alvarez</b>
            <Link href={project ? `/projects/${project.id}` : "/about"} className="asj-link">
              {project ? copy.viewProject : copy.moreAbout} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
      <div className="section"><ContactInvitation /></div>
    </div>
  );
}
