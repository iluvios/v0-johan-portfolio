// Server-side projection of the brand kit. Draft volumes, tests and project rates
// stay out of the browser. Use this same projection for the offline website preview.
import { industries } from "./industries";
import home from "@/docs/energy-media/copy/home.json";
import offer from "@/docs/energy-media/copy/offer.json";
import site from "@/docs/energy-media/copy/site.json";
import channels from "@/docs/energy-media/copy/channels.json";
import buyers from "@/docs/energy-media/copy/audiences.json";
import proof from "@/docs/energy-media/copy/proof.json";
import approvals from "@/docs/energy-media/copy/testimonials.json";
import model from "@/docs/energy-media/source/model";
import type { Language } from "@/lib/i18n";
import { AGENCY_BOOKING_URL, AGENCY_EMAIL, AGENCY_WHATSAPP } from "@/lib/site";

type Approval = {
  projectId: number;
  name: string;
  role: string;
  permission: "approved";
  source: string;
  approvedOn: string;
  quote: Partial<Record<Language, string>>;
};

export const projects = proof.projects;
export const projectFor = (id: string) => projects.find((p) => String(p.id) === id);
export const agencyMetadata = (lang: Language) => ({
  title: channels[lang].metaTitle,
  description: channels[lang].metaDescription,
});

export function homepage(lang: Language, storyId = home.defaultStory) {
  const entry = home.stories.find((s) => s.id === storyId);
  if (!entry) throw new Error("Unknown headline");
  const { role, cta, secondary, intro, bridge, problem } = home.shared[lang];
  return { title: entry[lang].title, role, cta, secondary, intro, bridge, problem };
}

export function clientQuotes(records: Approval[], language: Language) {
  return records.flatMap((r) => {
    const project = projects.find((p) => p.id === r.projectId);
    const quote = r.quote?.[language]?.trim();
    if (
      !project ||
      !quote ||
      !r.name?.trim() ||
      !r.role?.trim() ||
      r.permission !== "approved" ||
      !r.source?.trim() ||
      !/^\d{4}-\d{2}-\d{2}$/.test(r.approvedOn)
    )
      return [];
    return [{ name: r.name, role: r.role, brand: project.brand, quote }];
  });
}

function monthlyTeam(language: Language) {
  const fill: (x: string) => string = model.terms(offer, language);
  const {
    name,
    fee,
    lead,
    scope,
    siteLabel,
    site,
    existingLabel,
    existing,
    extraLabel,
    extra,
    retail,
    limits,
    owner,
    agency,
    ownership,
    why,
    contact,
  } = offer[language];
  return {
    name,
    fee: fill(fee),
    lead,
    scope,
    siteLabel,
    site: fill(site),
    existingLabel,
    existing,
    extraLabel,
    extra,
    retail,
    limits,
    owner,
    agency,
    ownership,
    why,
    contact,
  };
}

export function agencyPageCopy(language: Language) {
  const featured = projects.find((p) => p.id === proof.featured)!;
  const data = site[language];
  const fill: (x: string) => string = model.terms(offer, language);
  return {
    ...data,
    sectors: industries.map((m) => ({ slug: m.slug, name: m[language].name, intro: m[language].intro })),
    people: site.people.map((person, i) => ({ ...person, ...data.team.members[i] })),
    contact: { ...data.contact, draft: fill(data.contact.draft) },
    proof: {
      ...data.proof,
      title: data.proof.title.replace(
        "{{count}}",
        featured.count.toLocaleString(language === "es" ? "es-CO" : "en-US"),
      ),
    },
    hero: homepage(language),
    offer: monthlyTeam(language),
    faq: channels[language].faq,
    siteTrack: buyers.siteTrack[language],
    months: buyers.segments.map((s) => ({
      id: s.id,
      label: s[language].short,
      example: s[language].sample,
      weeks: s[language].weeks,
    })),
    week: home.shared[language].week,
    featured: featured.id,
    projects: projects.map((p) => ({
      id: p.id,
      brand: p.brand,
      cover: p.cover,
      reports: p.reports,
      ...p[language],
    })),
    feedback: clientQuotes(approvals.approved as Approval[], language),
  };
}

export function agencyContent() {
  return {
    en: agencyPageCopy("en"),
    es: agencyPageCopy("es"),
    email: AGENCY_EMAIL,
    booking: AGENCY_BOOKING_URL,
    whatsapp: AGENCY_WHATSAPP,
  };
}

export type AgencyContent = ReturnType<typeof agencyContent>;
export type AgencyCopy = ReturnType<typeof agencyPageCopy>;
export type Project = AgencyCopy["projects"][number];
