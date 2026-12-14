"use client";
import { AgencyImage } from "@/components/agency/image";
import {
  ArrowDownRight,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Check,
  MousePointer2,
  Pause,
  Play,
  ReceiptText,
  RotateCcw,
} from "lucide-react";
import { useStage, useLens, useMotionPaused } from "./agency/motion";
import { useState } from "react";
import { useAgency } from "./agency/context";
import { Eyebrow, Primary } from "./agency/frame";
import { ClientFeedback, FeaturedWork } from "./agency/work";
import { Pricing } from "./agency/pricing";

function Opening() {
  const {
    t: { hero, scene, nav },
  } = useAgency();
  const lens = useLens();
  const [first, ...rest] = hero.title.split(/(?<=\.)\s+/);
  return (
    <section {...lens} className="em-opening" aria-labelledby="em-claim">
      <div className="em-hero-art" aria-hidden="true">
        <AgencyImage
          src="/brand/energy/after-hours.webp"
          fetchPriority="high"
          width="1672"
          height="941"
          alt=""
        />
        <div className="em-shutters">
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
      <div className="em-wrap em-hero-inner">
        <div className="em-promise">
          <Eyebrow>{hero.role}</Eyebrow>
          <h1 id="em-claim">
            <span>{first}</span>
            {rest.length > 0 && (
              <>
                {" "}
                <span>{rest.join(" ")}</span>
              </>
            )}
          </h1>
          <p>{hero.intro}</p>
          <div className="em-hero-links">
            <Primary href="#pricing">{hero.cta}</Primary>
            <a className="em-text-link" href="#story">
              {nav.how}
              <ArrowDownRight size={19} aria-hidden="true" />
            </a>
          </div>
        </div>
        <a className="em-alert" href="#story">
          <AgencyImage src="/brand/energy/followup.svg" width="52" height="52" alt="" />
          <span className="em-alert-copy">
            <small>
              {scene.notice} <span> · {scene.time}</span>
            </small>
            <span className="em-message">{scene.message}</span>
            <span className="em-typing" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </span>
          <span className="em-alert-more">
            <span className="em-visually-hidden">{scene.link}</span>
            <ArrowDownRight size={19} aria-hidden="true" />
          </span>
        </a>
      </div>
    </section>
  );
}

function OrderReceipt() {
  const {
    t: { scene },
  } = useAgency();
  return (
    <div className="em-receipt">
      <div>
        <MousePointer2 size={21} aria-hidden="true" />
        {scene.via}
      </div>
      <div>
        <ReceiptText size={21} aria-hidden="true" />
        {scene.order}
      </div>
      <div>
        <Check size={21} aria-hidden="true" />
        {scene.result}
      </div>
    </div>
  );
}

function LeadStory() {
  const {
    t: { hero, scene },
  } = useAgency();
  const [i, select] = useState(0);
  const [manual, setManual] = useState(false);
  const { ref, onStage } = useStage();
  const paused = useMotionPaused();
  const end = scene.steps.length - 1;
  const last = i === end;
  const auto = !manual && !paused && !last;
  function choose(n: number) {
    setManual(true);
    select(n);
  }
  return (
    <section className="em-day em-space em-journey" id="story" aria-labelledby="story-title">
      <div className="em-wrap em-split">
        <div className="em-story-head">
          <Eyebrow>{scene.label}</Eyebrow>
          <h2 id="story-title">{hero.bridge}</h2>
          <p className="em-deck">{hero.problem}</p>
          <ol className="em-steps" aria-label={scene.tracker}>
            {scene.steps.map((s, n) => (
              <li key={n}>
                <button
                  type="button"
                  onClick={() => choose(n)}
                  aria-pressed={n === i}
                  aria-controls="conversation"
                >
                  <span aria-hidden="true">0{n + 1}</span>
                  <span>{s.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
        <div className="em-scene" ref={ref}>
          <div id="conversation" aria-live={auto ? "off" : "polite"} aria-atomic="true">
            {scene.steps.map((step, n) => (
              <div key={n} className="em-act" aria-hidden={n !== i}>
                <div className="em-dialogue">
                  <div className="em-sender">
                    <AgencyImage src="/brand/energy/followup.svg" alt="" width="35" height="35" />
                    {step.from}
                    {step.time && <span>{step.time}</span>}
                  </div>
                  {n === end ? (
                    <OrderReceipt />
                  ) : (
                    <>
                      <div className="em-utterance">{step.line}</div>
                      <div className="em-reply">
                        <span className="em-visually-hidden">{step.by}. </span>
                        {step.reply}
                      </div>
                    </>
                  )}
                </div>
                <h3>{step.heading}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
          <div className="em-transport">
            <small>
              {scene.frame} {i + 1} / {end + 1}
            </small>
            <span className="em-progress" aria-hidden="true">
              <i
                key={i}
                data-last={last || undefined}
                style={{ animationPlayState: auto && onStage ? "running" : "paused" }}
                onAnimationEnd={() => {
                  if (auto) select(i + 1);
                }}
              />
            </span>
            <button
              type="button"
              disabled={i === 0}
              onClick={() => choose(i - 1)}
              aria-label={scene.prev}
              title={scene.prev}
            >
              <ArrowLeft aria-hidden="true" size={21} />
            </button>
            {!paused && !last && (
              <button
                type="button"
                onClick={() => setManual(!manual)}
                aria-label={auto ? scene.stop : scene.run}
                title={auto ? scene.stop : scene.run}
              >
                {auto ? <Pause aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (last) {
                  select(0);
                  setManual(false);
                } else choose(i + 1);
              }}
              aria-label={last ? scene.again : scene.next}
              title={last ? scene.again : scene.next}
            >
              {last ? (
                <RotateCcw aria-hidden="true" size={20} />
              ) : (
                <ArrowRight aria-hidden="true" size={21} />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// A single compact entry from the home page. The full directory is keyboard and touch navigable.
function IndustryLink() {
  const {
    t: { nav, sectors },
  } = useAgency();
  return (
    <a className="em-find" href="/industries">
      <span className="em-fan" aria-hidden="true">
        {sectors.map(({ slug }) => (
          <AgencyImage
            src={"/brand/energy/industries/thumbs/" + slug + ".webp"}
            key={slug}
            width="96"
            height="120"
            alt=""
            loading="lazy"
          />
        ))}
      </span>
      <span>
        {nav.fit}
        <span>
          {nav.see}
          <ArrowUpRight size={19} aria-hidden="true" />
        </span>
      </span>
    </a>
  );
}

const symbols = ["owner", "common", "review", "sales"];
export function Benefits({ showIndustries = false }: { showIndustries?: boolean }) {
  const {
    t: { benefits },
  } = useAgency();
  return (
    <section className="em-capabilities em-space" aria-labelledby="benefits-title">
      <div className="em-wrap">
        <Eyebrow>{benefits.kicker}</Eyebrow>
        <h2 id="benefits-title">{benefits.title}</h2>
        <div className="em-four">
          {benefits.features.map(([title, body], i) => (
            <div key={i} className="em-outcome">
              <div className={"em-diagram em-diagram-" + i} aria-hidden="true">
                <AgencyImage
                  src={"/brand/energy/" + symbols[i] + ".svg"}
                  width="112"
                  height="112"
                  loading="lazy"
                  alt=""
                />
              </div>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
        {showIndustries && <IndustryLink />}
      </div>
    </section>
  );
}

export default function AgencyHome() {
  return (
    <>
      <Opening />
      <LeadStory />
      <Benefits showIndustries />
      <FeaturedWork />
      <ClientFeedback />
      <Pricing />
    </>
  );
}
