"use client";
import { AgencyImage } from "@/components/agency/image";
import { ArrowUpRight, ArrowRight } from "lucide-react";
import type { Project } from "@/lib/agency/content";
import { agencyPortfolioOverrides } from "@/lib/i18n";
import { useLens } from "./motion";
import { useAgency } from "./context";
import { Eyebrow, Primary } from "./frame";
import { Invite } from "./pricing";

type CoverProps = Pick<Project, "cover" | "alt">;

function Cover({ project, priority = false }: { project: CoverProps; priority?: boolean }) {
  return (
    <div className="em-print">
      <AgencyImage src={project.cover} alt={project.alt} loading={priority ? "eager" : "lazy"} />
    </div>
  );
}

export function FeaturedWork() {
  const {
    t: { proof, projects, featured },
  } = useAgency();
  const p = projects.find((p) => p.id === featured)!;
  const lens = useLens();
  return (
    <section className="em-day em-case em-space" id="work" aria-labelledby="work-title">
      <div className="em-wrap em-split">
        <div>
          <Eyebrow>
            {proof.kicker} · {p.brand}
          </Eyebrow>
          <h2 id="work-title">{proof.title}</h2>
          <p className="em-deck">{proof.line}</p>
          <p className="em-qualifier">{proof.context}</p>
          <div className="em-case-links">
            <Primary href={"/projects/" + p.id} variant="light">
              {proof.link}
            </Primary>
            <a className="em-text-link" href="/projects">
              {proof.all}
              <ArrowRight size={19} aria-hidden="true" />
            </a>
          </div>
        </div>
        <a
          {...lens}
          className="em-poster"
          href={"/projects/" + p.id}
          aria-label={proof.open + " · " + p.brand}
        >
          <Cover project={p} />
        </a>
      </div>
    </section>
  );
}

export function ClientFeedback({ id }: { id?: number }) {
  const {
    t: { feedback, proof, projects },
  } = useAgency();
  const quotes = feedback.filter((f) => !id || projects.some((p) => p.id === id && p.brand === f.brand));
  if (!quotes.length) return null;
  return (
    <section className="em-testimonials em-day em-space">
      <div className="em-wrap">
        <Eyebrow>{proof.verified}</Eyebrow>
        {quotes.map((f, i) => (
          <figure key={i}>
            <blockquote>“{f.quote}”</blockquote>
            <figcaption>
              {f.name} · {f.role} · {f.brand}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

type CatalogCard = Pick<Project, "id" | "brand" | "cover"> & { en: string | null; es: string | null };

export function AgencyProjects({ catalog }: { catalog?: CatalogCard[] }) {
  const {
    language,
    t: { projects, proof },
  } = useAgency();
  // The offline brand guide supplies only the original agency reports.
  // On the site the catalog controls visibility, including for those reports.
  const active = new Set(catalog?.map((p) => p.id));
  const reports = projects.filter((p) => !catalog || active.has(p.id));
  const reportIds = new Set(reports.map((p) => p.id));
  const cards = [
    ...reports,
    ...(catalog ?? []).filter((p) => !reportIds.has(p.id)).map((p) => ({
      ...p, alt: "", result: p[language],
    })),
  ];
  return (
    <>
      <section className="em-lead em-index em-space">
        <div className="em-wrap">
          <Eyebrow>{proof.kicker}</Eyebrow>
          <h1>{catalog ? agencyPortfolioOverrides[language].projectsTitle : proof.page}</h1>
          <div className="em-gallery">
            {cards.map((p, i) => (
              <a key={p.id} href={"/projects/" + p.id}>
                <Cover project={p} priority={i < 2} />
                <div className="em-card-copy">
                  <div>
                    <span className="em-credit">{reportIds.has(p.id) ? "Energy Media" : "Johan Alvarez"}</span>
                    <h2>{p.brand}</h2>
                    {p.result && <p>{p.result}</p>}
                  </div>
                  <ArrowUpRight size={30} aria-label={proof.open} />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
      <ClientFeedback />
      <Invite />
    </>
  );
}

export function AgencyCase({ id }: { id: number }) {
  const {
    t: { projects, proof },
  } = useAgency();
  const p = projects.find((pr) => pr.id === id);
  if (!p) return null;
  const reportNames = [p.id === 31 ? proof.analytics : proof.report, proof.keywords];
  return (
    <>
      <article className="em-case-page">
        <div className="em-lead em-space em-wrap em-split">
          <div>
            <Eyebrow>{p.brand}</Eyebrow>
            <h1>{p.title}</h1>
            <p className="em-deck">{p.bridge}</p>
            <p>{p.body}</p>
          </div>
          <a href={p.cover} target="_blank" rel="noreferrer" aria-label={proof.original}>
            <Cover project={p} priority />
            <span className="em-text-link">
              {proof.original}
              <ArrowUpRight size={18} aria-hidden="true" />
            </span>
          </a>
        </div>
        <div className="em-day em-space">
          <div className="em-wrap em-split">
            <div>
              <Eyebrow>{proof.limit}</Eyebrow>
              <h2>{p.result}</h2>
              <p className="em-deck">{p.limit}</p>
            </div>
            <div>
              {p.reports.map((src, i) => (
                <a className="em-evidence" href={src} key={src} target="_blank" rel="noreferrer">
                  <AgencyImage alt="" src={src} loading="lazy" />
                  <span className="em-text-link">
                    {reportNames[i]}
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
            <a className="em-text-link" href="/projects">
              {proof.more}
              <ArrowRight size={20} aria-hidden="true" />
            </a>
          </div>
        </div>
      </article>
      <ClientFeedback id={id} />
      <Invite />
    </>
  );
}
