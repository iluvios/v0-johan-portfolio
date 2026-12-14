"use client";
import { AgencyImage } from "@/components/agency/image";

import type { AgencyCopy } from "@/lib/agency/content";

import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { useAgency } from "./context";
import { Eyebrow, Primary } from "./frame";

type IndustryPlan = { slug: string; month: Pick<AgencyCopy["months"][number], "example" | "weeks"> };

export function SampleMonth({ industry }: { industry?: IndustryPlan }) {
  const {
    t: { months, week, price, siteTrack },
  } = useAgency();
  const [index, setIndex] = useState(0);
  const month = industry?.month ?? months[index];
  return (
    <div className="em-month">
      {!industry && (
        <div className="em-picker" role="group" aria-label={price.choose}>
          {months.map((m, n) => (
            <button key={m.id} aria-pressed={index === n} onClick={() => setIndex(n)}>
              {m.label}
            </button>
          ))}
        </div>
      )}
      <div className="em-calendar" aria-live="polite" key={index}>
        <h3>{month.example}</h3>
        <ol>
          {month.weeks.map(([label, task], i) => (
            <li key={i}>
              <small>
                {week} {i + 1}
              </small>
              <strong>{label}</strong>
              <p>{task}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="em-caveat">{siteTrack.note}</p>
      <h3>{siteTrack.title}</h3>
      <p>{siteTrack.body}</p>
    </div>
  );
}

export function Questions() {
  const {
    t: { faq, price },
  } = useAgency();
  return (
    <section className="em-day em-space em-questions" aria-labelledby="questions-title">
      <div className="em-wrap em-split">
        <h2 id="questions-title">{price.faq}</h2>
        <div>
          {faq.map(([q, a], i) => (
            <details key={i}>
              <summary>
                {q}
                <Plus aria-hidden="true" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PriceTerms() {
  const {
    t: { offer: o },
  } = useAgency();
  return (
    <dl className="em-costs">
      <div>
        <dt>{o.siteLabel}</dt>
        <dd>{o.site}</dd>
      </div>
      <div>
        <dt>{o.existingLabel}</dt>
        <dd>{o.existing}</dd>
      </div>
      <div>
        <dt>{o.extraLabel}</dt>
        <dd>
          {o.extra} {o.retail}
        </dd>
      </div>
    </dl>
  );
}

export function Pricing({ page = false, industry }: { page?: boolean; industry?: IndustryPlan }) {
  const {
    t: { offer: o, price, people, team },
  } = useAgency();
  const H = page ? "h1" : "h2";
  return (
    <section
      id="pricing"
      className={"em-price em-space" + (page ? " em-lead" : "")}
      aria-labelledby="price-title"
    >
      <div className="em-wrap">
        <div className="em-split">
          <div>
            <Eyebrow>{price.short}</Eyebrow>
            <H id="price-title">
              {o.name} <span>{o.fee}</span>
            </H>
            <p className="em-deck">{o.scope}</p>
            <p className="em-agreed">{o.lead}</p>
            <a href="/about" className="em-team-link">
              <span>
                {people.map((p) => (
                  <AgencyImage src={p.photo} alt="" width="40" height="40" loading="lazy" key={p.photo} />
                ))}
              </span>
              {team.people}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <PriceTerms />
        </div>
        <div className="em-plan-bottom">
          <div className="em-plan-links">
            <Primary href={industry ? "/contact?industry=" + industry.slug : "/contact"}>
              {o.contact}
            </Primary>
          </div>
          <div className="em-plan-accordions">
            <details>
              <summary>
                {price.month}
                <Plus aria-hidden="true" />
              </summary>
              <SampleMonth industry={industry} />
            </details>
            <details>
              <summary>
                {price.who}
                <Plus aria-hidden="true" />
              </summary>
              <p>{o.agency}</p>
              <p>
                {o.owner} {o.ownership}
              </p>
              <p>{o.limits}</p>
            </details>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Invite() {
  const {
    t: { offer: o, hero },
  } = useAgency();
  return (
    <section className="em-cta em-space">
      <div className="em-wrap">
        <h2>{o.why}</h2>
        <Primary href="/services#pricing">{hero.cta}</Primary>
        <a href="/contact" className="em-text-link">
          {o.contact}
          <ArrowRight size={18} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
