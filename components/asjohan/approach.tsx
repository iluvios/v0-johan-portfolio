"use client";

import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { usePortfolioCopy } from "@/lib/portfolio";
import { approach, toolkit } from "@/lib/asjohan/approach";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PressBlock } from "./press-block";

function Toolkit() {
  const { language, copy } = usePortfolioCopy();
  const es = language === "es";
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="asj-tool-trigger">
          {es ? "Ver mis herramientas" : "See my toolkit"} <Plus aria-hidden="true" size={20} />
        </button>
      </DialogTrigger>
      <DialogContent className="asj-toolkit" closeLabel={copy.close}>
        <DialogTitle>{es ? "Herramientas que uso" : "Tools I use"}</DialogTitle>
        <DialogDescription className="sr-only">
          {es ? "Qué hago con cada herramienta de marketing." : "How I use these tools in my work."}
        </DialogDescription>
        <dl tabIndex={0} aria-label={es ? "Herramientas por tarea" : "Tools by task"}>
          {toolkit.map((group) => (
            <div key={group.en[0]}>
              <dt>{group[language][0]}</dt>
              <dd>
                {group[language][1]}
                <ul className="asj-tool-names">
                  {group.tools.map((name) => <li key={name}>{name}</li>)}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}

export function Approach({ visibleSkills }: { visibleSkills: string[] }) {
  const { language } = usePortfolioCopy();
  const es = language === "es";
  return (
    <section className="asj-method" id="skills" aria-labelledby="method-title">
      <div className="page-shell asj-method-page">
        <h2 className="asj-heading" id="method-title">
          {es ? "Cómo " : "How I "}<em>{es ? "trabajo." : "work."}</em>
        </h2>
        <PressBlock />
        <ol className="asj-stages">
          {approach.map((stage, i) => {
            const [title, detail] = stage[language];
            const available = visibleSkills.includes(stage.skill);
            return (
              <li key={stage.skill}>
                <span className="asj-step-no" aria-hidden="true">0{i + 1}</span>
                <div>
                  <h3>
                    {available ? (
                      <Link href={`/projects?skill=${stage.skill}`} prefetch={false}>
                        {title}
                        <span className="sr-only">{es ? " — Ver proyectos" : " — See projects"}</span>
                        <ArrowUpRight size={24} aria-hidden="true" />
                      </Link>
                    ) : title}
                  </h3>
                  <p>{detail}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <Toolkit />
      </div>
    </section>
  );
}
