"use client";
import { AgencyImage } from "@/components/agency/image";
import { ArrowUpRight } from "lucide-react";
import { Eyebrow } from "./agency/frame";
import { useAgency } from "./agency/context";
import { Invite } from "./agency/pricing";

export default function AgencyAbout() {
  const {
    t: { team, people },
  } = useAgency();
  return (
    <>
      <section className="em-lead em-about em-space">
        <div className="em-wrap">
          <Eyebrow>{team.kicker}</Eyebrow>
          <div className="em-split">
            <h1>{team.heading}</h1>
            <p className="em-deck">{team.intro}</p>
          </div>
          <div className="em-four">
            {people.map((p, i) => (
              <article key={p.photo}>
                <AgencyImage src={p.photo} alt={p.name} width="640" height="800" />
                <h2>{p.name}</h2>
                <strong>{p.role}</strong>
                <p>{p.body}</p>
                {i === 0 && (
                  <a className="em-text-link" href="https://asjohan.com/" target="_blank" rel="noreferrer">
                    {team.link} <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="em-day em-space">
        <div className="em-wrap em-split">
          <div>
            <h2>{team.sub}</h2>
            <p className="em-deck">{team.body}</p>
          </div>
          <div>
            <h2>{team.who}</h2>
            <p className="em-deck">{team.more}</p>
          </div>
        </div>
      </section>
      <Invite />
    </>
  );
}
