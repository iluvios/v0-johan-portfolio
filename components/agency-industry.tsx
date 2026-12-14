"use client";

import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, MessageCircle, RotateCcw } from "lucide-react";
import { getIndustry, industries } from "@/lib/agency/industries";
import { AgencyImage } from "./agency/image";
import { useAgency } from "./agency/context";
import { Eyebrow, Primary } from "./agency/frame";
import { Pricing, Questions } from "./agency/pricing";
import { useLens } from "./agency/motion";

const photo = (slug: string, thumb = false) =>
  "/brand/energy/industries/" + (thumb ? "thumbs/" : "") + slug + ".webp";

export function Industries() {
  const {
    language,
    t: { nav },
  } = useAgency();
  const [selected, setSelected] = useState(0);
  const lens = useLens();
  const current = industries[selected];
  return (
    <section className="em-directory em-lead em-space">
      <div className="em-wrap em-split" {...lens}>
        <div>
          <Eyebrow>{nav.area}</Eyebrow>
          <h1>{nav.industryTitle}</h1>
          <nav aria-label={nav.choose}>
            {industries.map((item, n) => (
              <a
                key={item.slug}
                data-active={selected === n || undefined}
                href={"/industries/" + item.slug}
                onPointerEnter={() => setSelected(n)}
                onFocus={() => setSelected(n)}
              >
                <AgencyImage src={photo(item.slug, true)} width="52" height="62" alt="" />
                {item[language].name}
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>
        <div className="em-market-window" aria-hidden="true">
          <AgencyImage
            src={photo(current.slug)}
            key={current.slug}
            loading="lazy"
            alt=""
            width="960"
            height="1200"
          />
          <div className="em-preview" key={selected}>
            <small>
              {nav.exampleTag} · {current[language].name}
            </small>
            <p>{current[language].example}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AgencyIndustry({ slug, headline }: { slug: string; headline?: string }) {
  const {
    language,
    t: { nav, hero, scene },
  } = useAgency();
  const market = getIndustry(slug)?.[language];
  const [reply, setReply] = useState(false);
  const lens = useLens();
  if (!market) return null;
  return (
    <>
      <section className="em-industry em-lead em-space" {...lens}>
        <div className="em-wrap em-split">
          <div className="em-sector-claim">
            <a className="em-backlink" href="/industries">
              <Eyebrow>{market.name}</Eyebrow>
              <ArrowUpRight size={17} aria-hidden="true" />
              <span className="em-visually-hidden">{nav.all}</span>
            </a>
            <h1>{headline ?? market.title}</h1>
            <p className="em-deck">{market.body}</p>
            <div className="em-hero-links">
              <Primary href="#pricing">{hero.cta}</Primary>
              <a className="em-text-link" href="#approach">
                {nav.method}
                <ArrowDownRight size={19} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="em-market-window">
            <AgencyImage src={photo(slug)} alt="" width="960" height="1200" fetchPriority="high" />
            <div className="em-preview">
              <div aria-live="polite" aria-atomic="true" key={String(reply)}>
                <small>
                  {nav.exampleTag} · {reply ? scene.steps[0].from : scene.steps[0].by}
                </small>
                <p>{reply ? market.reply : market.example}</p>
              </div>
              <button type="button" onClick={() => setReply(!reply)}>
                {reply ? (
                  <RotateCcw size={17} aria-hidden="true" />
                ) : (
                  <MessageCircle size={18} aria-hidden="true" />
                )}
                {reply ? nav.closeReply : nav.openReply}
              </button>
            </div>
          </div>
        </div>
      </section>
      <section className="em-space em-day em-approach" id="approach">
        <div className="em-wrap">
          <Eyebrow>{nav.method}</Eyebrow>
          <h2>{market.approach}</h2>
          <ol className="em-path">
            {market.steps.map(([title, text], n) => (
              <li key={n}>
                <span aria-hidden="true">0{n + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <div className="em-metric">
            <span>{nav.fromAd}</span>
            <h3>{market.goal}</h3>
          </div>
        </div>
      </section>
      <Pricing industry={{ slug, month: market.month }} />
      <Questions />
    </>
  );
}
