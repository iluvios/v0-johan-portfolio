// Skills are a lens on published projects, never a condition for listing one.
// Websites and apps already have their own categories in the project data.
export const skills = [
  { key: "strategy", en: "Market & positioning", es: "Mercado y posicionamiento", ids: [50, 28, 25, 43, 41, 49, 37, 31] },
  { key: "martech", en: "Marketing technology", es: "Tecnología de marketing", ids: [50, 28, 25, 43, 41, 49, 54, 29, 37, 31, 46, 45] },
  { key: "campaigns", en: "Campaign planning", es: "Plan de campaña", ids: [50, 28, 25, 43, 41, 49, 54, 37, 31] },
  { key: "testing", en: "A/B testing", es: "Pruebas A/B", ids: [50, 28, 43, 49] },
  { key: "paid", en: "Paid acquisition", es: "Pauta digital", ids: [50, 25, 43, 41, 49, 37, 31, 54] },
  { key: "crm", en: "CRM & automation", es: "CRM y automatización", ids: [50, 28, 43, 41, 45, 46, 54] },
  { key: "analytics", en: "Analytics", es: "Analítica", ids: [50, 28, 25, 29, 41, 49, 37, 54] },
  { key: "leadership", en: "Team leadership", es: "Liderazgo", ids: [28, 43, 41, 37, 31, 53, 52, 51] },
  { key: "ai", en: "AI in practice", es: "IA aplicada", ids: [28, 46, 45, 44, 53, 52] },
  { key: "ecommerce", en: "Ecommerce", es: "Comercio electrónico", ids: [25, 54, 48, 47, 30] },
  { key: "b2b", en: "B2B", es: "B2B", ids: [28, 49, 41, 54, 46, 45, 40] },
] as const;

export type Skill = (typeof skills)[number]["key"];

export function projectSkills(id: number) {
  return skills.filter((skill) => (skill.ids as readonly number[]).includes(id));
}
