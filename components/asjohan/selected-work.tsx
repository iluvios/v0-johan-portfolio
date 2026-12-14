"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { usePortfolioCopy } from "@/lib/portfolio";
import { highlights } from "@/lib/asjohan/approach";

type Preview = { id: number; title: string; image: string };

export function SelectedWork({ items, count }: { items: Preview[]; count: number }) {
  const { copy, language } = usePortfolioCopy();
  const es = language === "es";
  return (
    <section className="page-shell asj-showcase" id="selected-work" aria-labelledby="work-heading">
      <h2 className="asj-heading" id="work-heading">
        {es ? "Proyectos " : "Selected "}<em>{es ? "destacados." : "work."}</em>
      </h2>
      {items.length > 0 && (
        <ul className="asj-prints">
          {items.map(({ id, image, title }) => (
            <li key={id}>
              <Link href={`/projects/${id}`} className="asj-project" prefetch={false}>
                <div className="asj-proof">
                  <img src={image} alt="" loading="lazy" width={1600} height={800} />
                </div>
                <h3>{title} <ArrowUpRight aria-hidden="true" size={24} /></h3>
                <p>{highlights[id][language]}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href="/projects" className="asj-link asj-see-all">
        {count > 1 ? copy.projectCount.replace("{count}", String(count)) : copy.allWork}
        <ArrowRight size={19} aria-hidden="true" />
      </Link>
    </section>
  );
}
