import type { Skill } from "./skills";
import type { Language } from "../i18n";

type Stage = { skill: Skill } & Record<Language, readonly [title: string, detail: string]>;

// Each principle stands on its own. The links open real examples in the catalog.
export const approach = [
  {
    skill: "strategy",
    en: ["Market & positioning", "I interview buyers and study competitors to define our ideal customer profile and position the brand."],
    es: ["Mercado y posicionamiento", "Hablo con clientes y estudio a la competencia para definir el perfil de cliente ideal y posicionar la marca."],
  },
  {
    skill: "martech",
    en: ["Marketing technology", "I design and build sites and stores, write the copy and connect the CRM, email and tracking."],
    es: ["Tecnología de marketing", "Diseño sitios y tiendas, escribo los textos y conecto el CRM, el correo y la analítica."],
  },
  {
    skill: "campaigns",
    en: ["Campaign planning", "I set the goal and budget, then plan the offer, channels and launch dates with the team."],
    es: ["Plan de campaña", "Defino el objetivo y el presupuesto. Con el equipo elijo la oferta, los canales y las fechas."],
  },
  {
    skill: "testing",
    en: ["A/B testing", "I test offers, ads, pages, even the first line of an email. One change at a time."],
    es: ["Pruebas A/B", "Pruebo ofertas, anuncios, páginas y hasta la primera línea del correo. Una cosa a la vez."],
  },
] as const satisfies readonly Stage[];

export const toolkit = [
  {
    en: ["Web & ecommerce", "I write product copy, design pages and build sites and stores."],
    es: ["Sitios y tiendas en línea", "Escribo los textos, diseño las páginas y monto el sitio o la tienda."],
    tools: ["Shopify", "Webflow", "WordPress"],
  },
  {
    en: ["Prospecting", "I research target accounts, find contacts and follow up on site visits."],
    es: ["Prospección", "Identifico empresas que encajan con el perfil, busco contactos y les doy seguimiento tras su visita al sitio."],
    tools: ["Clay", "Apollo", "RB2B"],
  },
  {
    en: ["CRM & email", "I route leads to sales and automate follow-up emails."],
    es: ["CRM y correo", "Asigno los contactos a ventas y programo correos según lo que hace cada persona."],
    tools: ["Salesforce", "HubSpot", "ActiveCampaign", "SendGrid"],
  },
  {
    en: ["Tracking & analytics", "I set up pixels and events, then check search visibility, conversions and sales."],
    es: ["Medición y analítica", "Configuro píxeles y eventos de conversión. Reviso las búsquedas, la navegación y el origen de las ventas."],
    tools: ["Google Tag Manager", "GA4", "Search Console", "Wicked Reports"],
  },
  {
    en: ["Automation & bots", "I connect forms, update records and alert sales when a lead needs attention."],
    es: ["Automatización y bots", "Conecto formularios, actualizo registros y envío alertas a la persona que debe atender cada oportunidad."],
    tools: ["n8n", "UiPath"],
  },
] as const;

export const highlights: Record<number, Record<Language, string>> = {
  50: {
    en: "I tested ads and landing pages tailored to different kinds of car sellers.",
    es: "Probé anuncios y páginas pensados para distintos perfiles de vendedores de carros.",
  },
  28: {
    en: "I set up Salesforce and ran cold email campaigns that helped sales close six annual contracts.",
    es: "Configuré Salesforce y lancé campañas de correo en frío que ayudaron a ventas a cerrar seis contratos anuales.",
  },
  25: {
    en: "I rebuilt the Shopify store and added a tool that matches camping gear to a shopper’s vehicle.",
    es: "Renové la tienda en Shopify y creé una herramienta para elegir equipo de camping según el vehículo.",
  },
  43: {
    en: "I invited a nurse in Berlin to answer candidates’ questions before their first interview.",
    es: "Invité a un enfermero en Berlín a responder las preguntas de los candidatos antes de su primera entrevista.",
  },
};
