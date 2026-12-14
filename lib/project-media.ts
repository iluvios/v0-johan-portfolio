import type { Language } from "./i18n";
import type { Project } from "./projects";
import { galleryLabel, withGalleryMeta } from "./media";

// Captions follow the original files if the editor changes their order.
const captions: [string, string, string][] = [
  ["revy-meta-aug-2025-users-", "Revy Autos in Meta Ads Manager, August 2025", "Resultados de Revy Autos en Meta, agosto de 2025"],
  ["revy-meta-sep2024-mar2025-before-", "Baseline in Meta Ads Manager, September 2024 through March 2025", "Periodo de referencia en Meta, de septiembre de 2024 a marzo de 2025"],
  ["revy-meta-may-2025-", "Meta campaigns, May 2025", "Campañas en Meta, mayo de 2025"],
  ["revy-meta-sep-2025-users-", "The following month in Meta Ads Manager, September 2025", "Resultados del mes siguiente en Meta, septiembre de 2025"],
  ["international-nurses-4em", "International Nurses website", "Sitio de International Nurses"],
  ["international-nurses-webinar-germany-email-", "Invitation to a conversation with a nurse who moved to Germany", "Invitación a conversar con un enfermero que se mudó a Alemania"],
  ["international-nurses-webinar-registrations-", "Webinar registrations, July through October 2023", "Inscripciones a las charlas, de julio a octubre de 2023"],
  ["Autobruder-portada-", "AB Overland storefront", "Tienda en línea de AB Overland"],
];

const spanishLabels: Record<string, string> = {
  "Results: Google Search Console": "Resultados en Google Search Console",
  "Results: SendGrid": "Resultados en SendGrid",
  "Results: Google Analytics": "Resultados en Google Analytics",
  "Results: Webinar registrations": "Inscripciones a las charlas",
  "Website walkthrough": "Recorrido por el sitio",
  "Results: Google Ads": "Resultados en Google Ads",
  "Results: Google Ads keywords": "Palabras clave en Google Ads",
  "Results: Meta Ads": "Resultados en Meta Ads",
  Email: "Correo electrónico",
};

// One entry per original asset. A gallery record may add a caption or a
// preferred view to the cover without changing the file it points to.
export function projectMedia(project: Project, language?: Language) {
  const sources = new Map<string, string>();
  for (const src of [project.image_url, ...project.gallery]) {
    if (!src || src.includes("placeholder")) continue;
    const path = src.split("#")[0];
    // This retired WordPress report returns 403. Preserve its source in the
    // catalog, but omit the slide until the original can be restored.
    if (language && path === "https://energymedia.com.co/wp-content/uploads/2025/05/user-engagement-time.png") continue;
    sources.set(path, src);
  }

  return Array.from(sources, ([path, src]) => {
    if (!language) return src;
    const label = galleryLabel(src);
    const file = path.split("/").pop() ?? "";
    const caption = captions.find(([prefix]) => file.startsWith(prefix));
    const localized = language === "es"
      ? caption?.[2] ?? spanishLabels[label]
      : label || caption?.[1];
    return localized && localized !== label ? withGalleryMeta(src, { label: localized }) : src;
  });
}
