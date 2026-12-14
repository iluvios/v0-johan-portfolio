"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, MousePointer2, ScanLine, Workflow as Flow, Gauge } from "lucide-react";
import { usePortfolioCopy } from "@/lib/portfolio";
import { originalFor, workflows, workflowTitle } from "@/lib/asjohan/workflows";
import type { Project } from "@/lib/projects";
import { Original } from "./original";

const icons = [MousePointer2, ScanLine, Flow, Gauge];

function Steps({ project }: { project: Project }) {
  const { language, copy } = usePortfolioCopy();
  const [index, setIndex] = useState(0);
  const steps = workflows[project.id];
  const current = steps[index];
  const original = originalFor(project, current);
  return (
    <div className="asj-process">
      <ol aria-label={workflowTitle[language]}>
        {steps.map((step, i) => {
          const Icon = icons[i];
          return (
            <li key={step.tool + i}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-pressed={index === i}
                aria-controls="workflow-note"
              >
                <span className="asj-node"><Icon aria-hidden="true" size={21} /></span>
                <span className="asj-node-copy"><small>0{i + 1}</small>{step[language][0]}</span>
              </button>
              {i < steps.length - 1 && <ArrowRight size={21} aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
      <div id="workflow-note" aria-live="polite" aria-atomic="true">
        <div className="asj-process-copy" key={index}>
          <h3>{current.tool}</h3>
          <p>{current[language][1]}</p>
          {original && <Original src={original} title={project.title} caption={current[language][0]} />}
        </div>
      </div>
      <div className="asj-process-footer">
        <span className="asj-label">{project.title}</span>
        <Link className="asj-link" href="#project-media">
          {copy.gallery} <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

export function Workflow({ project }: { project: Project }) {
  const { language } = usePortfolioCopy();
  if (!workflows[project.id]) return null;
  const es = language === "es";
  return (
    <section className="asj-workflow" aria-labelledby="workflow-heading">
      <div className="asj-workflow-intro">
        <p className="asj-label">{es ? "Tecnología de marketing" : "Marketing technology"}</p>
        <h2 className="asj-heading" id="workflow-heading">{workflowTitle[language]}<em>.</em></h2>
      </div>
      <Steps key={project.id} project={project} />
    </section>
  );
}
