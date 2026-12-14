"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { usePortfolioCopy } from "@/lib/portfolio";

export function Story() {
  const { copy, language } = usePortfolioCopy();
  const es = language === "es";
  return (
    <section className="asj-story" id="about" aria-labelledby="story-title">
      <div className="page-shell asj-story-page">
        <div className="asj-shop">
          <Image src="/images/johan/shop.webp" alt={copy.storyArt} width={1254} height={1254}
            sizes="(max-width: 760px) 210px, (max-width: 1280px) 37vw, 460px" />
        </div>
        <div className="asj-bio">
          <h2 id="story-title" className="asj-heading">
            {es ? "Cómo llegué " : "How I got "}<em>{es ? "hasta aquí." : "here."}</em>
          </h2>
          <p className="asj-text">{es
            ? "Empecé a programar en el colegio. En la universidad abrí una tienda de videojuegos. Yo hacía los anuncios y atendía a los clientes. Sus preguntas me mostraban qué faltaba en las páginas de producto."
            : "I started programming in high school. In college I opened a gaming store, ran the ads and answered customer messages. Their questions showed me what my product pages were missing."}</p>
          <p className="asj-text">{es
            ? "Después cofundé Energy Media y lideré un equipo de ocho personas. Hoy trabajo con empresas B2B y tiendas en línea de Estados Unidos y América Latina."
            : "I went on to cofound Energy Media and lead a team of eight. Today I work with B2B and ecommerce teams across the US and Latin America."}</p>
          <div className="asj-actions">
            <Link className="asj-button" href="/contact">{copy.talk} <ArrowUpRight size={18} aria-hidden="true" /></Link>
            <Link className="asj-link" href="/about">{copy.moreAbout} <ArrowUpRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
