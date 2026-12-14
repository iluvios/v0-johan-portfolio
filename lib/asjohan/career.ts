import type { WorkExperience } from "@/lib/profile-data";
import type { Language } from "@/lib/i18n";

const roles = new Map([
  ["Growth & Martech Consultant", "Consultor de crecimiento y tecnología de marketing"],
  ["Senior Martech Specialist", "Especialista sénior en tecnología de marketing"],
  ["Marketing Freelancer", "Consultor de marketing"],
  ["Marketing & Automation Lead", "Líder de marketing y automatización"],
  ["Marketing & Sales Lead (Cofounder)", "Cofundador y líder de marketing y ventas"],
  ["Digital Marketing Analyst", "Analista de marketing digital"],
  ["Founder", "Fundador"],
  ["Fullstack Software Developer", "Desarrollador de software full stack"],
]);

const months: Record<string, string> = {
  Jan: "ene", Feb: "feb", Mar: "mar", Apr: "abr", May: "may", Jun: "jun", June: "jun",
  Jul: "jul", Aug: "ago", Sep: "sep", Oct: "oct", Nov: "nov", Dec: "dic",
};

export function spanishPeriod(period: string) {
  return period
    .replace(/\b[A-Z][a-z]{2,3}\b/g, (month) => months[month] ?? month)
    .replace("Present", "actualidad")
    .replace(" to ", " – ");
}

export function careerEntry(experience: WorkExperience, language: Language) {
  const { role, company, period } = experience;
  if (language === "en") return { role, company, period };
  return {
    role: roles.get(role) ?? role,
    company: ["Freelance", "Independent Consultant"].includes(company) ? "Independiente" : company,
    period: spanishPeriod(period),
  };
}
