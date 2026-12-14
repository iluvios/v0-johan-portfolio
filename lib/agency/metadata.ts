import type { Metadata } from "next";
import type { Language } from "@/lib/i18n";
import { agencyPageCopy, agencyMetadata, projectFor } from "./content";
import { getServerLanguage } from "@/lib/tenant-server";

export function agencyMeta(lang: Language, path: string, title: string, description: string): Metadata {
  const canonical = "https://energymedia.com.co" + path;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: title + " | Energy Media",
      description,
      url: canonical,
      siteName: "Energy Media",
      locale: lang === "es" ? "es_CO" : "en_US",
      type: "website",
    },
  };
}

export async function agencySectionMeta(section: "services" | "work" | "about" | "contact" | "industries") {
  const lang = await getServerLanguage();
  const t = agencyPageCopy(lang);
  const { description } = agencyMetadata(lang);
  const descriptions = {
    industries: t.nav.industryIntro,
    services: t.offer.name + " · " + t.offer.fee + ". " + t.offer.scope,
    work: t.projects.map((p) => p.brand).join(" · ") + ". " + t.proof.line,
    about: t.team.intro,
    contact: t.contact.intro,
  };
  return agencyMeta(
    lang,
    section === "work" ? "/projects" : "/" + section,
    t.meta[section],
    descriptions[section] || description,
  );
}

export async function caseMeta(id: string): Promise<Metadata> {
  const lang = await getServerLanguage();
  const project = projectFor(id);
  return project
    ? agencyMeta(lang, "/projects/" + id, project.brand, project[lang].result)
    : { robots: { index: false } };
}
