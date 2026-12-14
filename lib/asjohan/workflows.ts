import type { Language } from "@/lib/i18n";
import type { Project } from "@/lib/projects";

export type Step = {
  tool: string;
  en: [label: string, detail: string];
  es: [label: string, detail: string];
  original?: string;
};

// Conceptual customer journeys. Each step names the tool used for that
// task without implying a direct API integration between every pair.
export const workflows: Record<number, Step[]> = {
  50: [
    {
      tool: "Meta Ads",
      en: ["Test the promise", "We tested creative every week, at times up to 30 new ads. The question was which promise made a car owner want to sell privately."],
      es: ["Probar la promesa", "Cada semana probábamos anuncios nuevos, hasta 30 en una sola semana. Queríamos saber qué motivaba a los dueños a vender su carro por su cuenta."],
      original: "revy-meta-may-2025-",
    },
    {
      tool: "Landing pages",
      en: ["Match the page", "I got buy-in for separate pages for different kinds of sellers. We compared how often a click ended in a completed registration."],
      es: ["Adaptar la página", "Convencí al equipo de probar páginas para distintos perfiles de vendedores. Comparamos qué porcentaje de los clics terminaba en registros."],
      original: "gallery-1790999878199-",
    },
    {
      tool: "ActiveCampaign",
      en: ["Welcome new users", "I built the email sequence after registration. The first emails welcomed the seller, then introduced features they could pay for."],
      es: ["Dar la bienvenida", "Armé una secuencia de correos después del registro. Primero les dábamos la bienvenida y luego les presentábamos las funciones de pago."],
      original: "gallery-1791000214629-",
    },
    {
      tool: "Wicked Reports",
      en: ["Trace each signup", "I connected ad platforms and ActiveCampaign for attribution. In Meta’s own reports I compared the cost of a registration across periods, including the month it rose again."],
      es: ["Medir el registro", "Conecté las plataformas de publicidad y ActiveCampaign para medir la atribución. En los informes de Meta comparé el costo por registro entre periodos, incluido el mes en que volvió a subir."],
      original: "revy-meta-sep-2025-users-",
    },
  ],
  28: [
    {
      tool: "Segment",
      en: ["Organize contacts", "We started with about 90,000 contacts in trucking. I used Segment to manage how contact data moved through the outreach process."],
      es: ["Organizar contactos", "Partimos de unos 90.000 contactos del sector de transporte. Usé Segment para gestionar el flujo de datos durante la prospección."],
    },
    {
      tool: "SendGrid + GPT-3",
      en: ["Test the opening", "I used GPT-3 to personalize the opening line. We tested different versions of cold emails and sent them through SendGrid."],
      es: ["Probar el mensaje", "Usé GPT-3 para personalizar la primera línea. Probamos distintas versiones de los correos en frío y los enviamos por SendGrid."],
    },
    {
      tool: "Salesforce",
      en: ["Follow up", "I set up Salesforce as the CRM for the sales team. About 60 qualified leads came from the email campaign. Six became clients."],
      es: ["Hacer seguimiento", "Configuré Salesforce como CRM del equipo comercial. La campaña por correo generó unos 60 prospectos calificados. Seis se convirtieron en clientes."],
    },
    {
      tool: "UiPath",
      en: ["Deliver the work", "I grew and led a team of four that automated repetitive work for clients. That gave me concrete examples to bring into future sales conversations."],
      es: ["Cumplir lo vendido", "Formé y lideré un equipo de cuatro personas que automatizaba tareas repetitivas para los clientes. De ahí salieron ejemplos concretos para las siguientes conversaciones de venta."],
    },
  ],
  25: [
    {
      tool: "GA4",
      en: ["Check the numbers", "I rebuilt conversion tracking and used online orders for the comparison. We couldn’t reliably measure phone sales."],
      es: ["Revisar los datos", "Configuré de nuevo la medición de conversiones y comparé los pedidos en línea. No podíamos medir las ventas telefónicas con suficiente precisión."],
    },
    {
      tool: "Merchant Center",
      en: ["Fix the catalog", "The store’s domain hadn’t been claimed in Merchant Center, so Shopping ads weren’t appearing in the US. I fixed the setup and expanded the catalog."],
      es: ["Corregir el catálogo", "Faltaba reclamar el dominio en Merchant Center y los anuncios de Shopping no aparecían en Estados Unidos. Corregí la configuración y amplié el catálogo."],
      original: "1790804456362-",
    },
    {
      tool: "Shopify",
      en: ["Plan a setup", "I rebuilt product pages and checkout, then built a configurator to help shoppers put together camping gear for their cars."],
      es: ["Equipar el carro", "Rehice las fichas de producto y el proceso de compra. También creé un configurador para combinar accesorios de camping según el carro."],
      original: "Autobruder-portada-",
    },
    {
      tool: "Shopify",
      en: ["Compare orders", "We compared two periods of 61 days each. Online orders rose from 66 to 153 with the same ad budget. Traffic was up 12%."],
      es: ["Comparar pedidos", "Comparamos dos periodos de 61 días. Con el mismo presupuesto de pauta, los pedidos en línea pasaron de 66 a 153. Las visitas aumentaron un 12 %."],
      original: "1790804456818-",
    },
  ],
  43: [
    {
      tool: "WordPress",
      en: ["Reach nurses", "I rebuilt the site around the questions nurses in Latin America had about working abroad and optimized it for relevant searches."],
      es: ["Llegar al público", "Rehice el sitio en torno a las dudas de quienes buscaban ejercer la enfermería en otro país. Lo optimicé para esas búsquedas."],
      original: "international-nurses-4em",
    },
    {
      tool: "SendGrid",
      en: ["Invite a peer", "We invited nurses to talk to someone who had already moved. One guest told the story of his first six months in Berlin."],
      es: ["Invitar a un colega", "Invitamos a los interesados a conversar con alguien que ya había dado el paso. Un enfermero contó cómo fueron sus primeros seis meses en Berlín."],
      original: "international-nurses-webinar-germany-email-",
    },
    {
      tool: "Webinars",
      en: ["Meet as a group", "We moved a weekly group conversation ahead of the one-to-one interview. In the first three months we recorded 143 registrations."],
      es: ["Conversar en grupo", "Programamos una charla grupal semanal antes de la entrevista individual. En tres meses registramos 143 inscripciones."],
      original: "international-nurses-webinar-registrations-",
    },
    {
      tool: "HubSpot",
      en: ["Keep in touch", "I organized follow-up in HubSpot. A nurse could first hear other people’s questions and then bring personal concerns to an individual call."],
      es: ["Seguir en contacto", "Organicé el seguimiento en HubSpot. Cada persona podía escuchar las dudas del grupo y luego llevar sus propias inquietudes a la llamada individual."],
    },
  ],
};

export const revyPeriods = [
  { en: ["Sep 2024 – Mar 2025", "$17.94"], es: ["Sep 2024 – mar 2025", "US$17,94"], original: "revy-meta-sep2024-mar2025-before-" },
  { en: ["Aug 2025", "$7.07"], es: ["Ago 2025", "US$7,07"], original: "revy-meta-aug-2025-users-" },
  { en: ["Sep 2025", "$17.34"], es: ["Sep 2025", "US$17,34"], original: "revy-meta-sep-2025-users-" },
];

export function originalFor(project: Project, step: Pick<Step, "original">) {
  const prefix = step.original;
  if (!prefix) return;
  return [project.image_url, ...project.gallery].find(
    (src): src is string => !!src?.split("/").pop()?.startsWith(prefix),
  );
}

export const workflowTitle: Record<Language, string> = { en: "Under the hood", es: "Cómo lo configuré" };
