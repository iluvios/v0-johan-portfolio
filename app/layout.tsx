import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "./johan.css";
import "@/docs/energy-media/assets/energy.css";
import "./energy.css";
import {agencyContent, agencyMetadata} from "@/lib/agency/content";
import SiteShell from "@/components/site-shell";
import { SiteProvider } from "@/contexts/site-context";
import { LanguageProvider } from "@/contexts/language-context";
import { PortfolioMotion } from "@/components/portfolio-motion";
import { AGENCY_EMAIL, CONTACT_EMAIL, LINKEDIN_URL } from "@/lib/site";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const space = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const site = await getServerSite();

  if (site === "energymedia") {
    const lang = await getServerLanguage();
    const {title,description}=agencyMetadata(lang);
    return {
      alternates:{canonical:"https://energymedia.com.co/"},
      metadataBase: new URL("https://energymedia.com.co"),
      title: {
        default: title,
        template: "%s | Energy Media",
      },
      description,
      openGraph: {
        title,
        description,
        url: "https://energymedia.com.co",
        locale:lang==="es"?"es_CO":"en_US",
        siteName: "Energy Media",
        type: "website",
      },
      twitter: { card: "summary_large_image" },
      icons: { icon: "/brand/energy/symbol-night.svg", apple: "/brand/energy/symbol-night.png" },
    };
  }

  const es = (await getServerLanguage()) === "es";
  const title = es
    ? "Johan Alvarez | Estrategia y tecnología de marketing"
    : "Johan Alvarez | Senior Growth Marketer";
  const description = es
    ? "Lidero equipos de marketing, pruebo campañas y configuro el CRM, la medición y el seguimiento para saber qué genera ventas. Conoce mis proyectos y mi trayectoria."
    : "I lead growth marketing teams and set up the tracking, CRM and automation behind their campaigns. See my work, results and CV.";
  return {
    metadataBase: new URL("https://asjohan.com"),
    title: { default: title, template: "%s | Johan Alvarez" },
    description,
    openGraph: {
      title,
      description,
      url: "https://asjohan.com",
      siteName: "A.S. Johan",
      type: "website",
    },
    twitter: { card: "summary_large_image" },
    icons: {
      icon: { url: "/brand/asj/icon.svg", type: "image/svg+xml" },
      apple: "/brand/asj/apple-touch-icon.png",
    },
  };
}

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Johan Alvarez",
  jobTitle: "Senior Growth Marketer",
  url: "https://asjohan.com",
  image: "https://asjohan.com/images/johan/share.jpg",
  email: `mailto:${CONTACT_EMAIL}`,
  sameAs: [LINKEDIN_URL],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Medellín",
    addressCountry: "CO",
  },
  knowsLanguage: ["en", "es"],
  knowsAbout: [
    "Growth marketing",
    "Marketing automation",
    "Clay",
    "Salesforce",
    "HubSpot",
    "n8n",
    "Attribution",
    "Paid media",
  ],
};

const agencyJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: "Energy Media",
  description: agencyMetadata("en").description,
  url: "https://energymedia.com.co",
  email: `mailto:${AGENCY_EMAIL}`,
  founder: {
    "@type": "Person",
    name: "Johan Alvarez",
    url: "https://asjohan.com",
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Medellín",
    addressCountry: "CO",
  },
  areaServed: ["CO", "US", "LATAM"],
  availableLanguage: ["es", "en"],
};

export async function generateViewport(): Promise<Viewport> {
  return {
    themeColor: (await getServerSite()) === "asjohan" ? "#fdf3df" : "#080e1c",
    width: "device-width",
    initialScale: 1,
  };
}

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [site, initialLanguage] = await Promise.all([
    getServerSite(),
    getServerLanguage(),
  ]);
  const jsonLd = site === "energymedia" ? {...agencyJsonLd,description:agencyMetadata(initialLanguage).description} : personJsonLd;

  return (
    <html
      lang={initialLanguage}
      data-site={site}
      data-scroll-behavior="smooth"
      className={`dark bg-background ${inter.variable} ${space.variable}`}
    >
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <SiteProvider site={site}>
          <LanguageProvider initialLanguage={initialLanguage}>
            <PortfolioMotion>
              <SiteShell agency={site === "energymedia"?agencyContent():undefined}>{children}</SiteShell>
            </PortfolioMotion>
          </LanguageProvider>
        </SiteProvider>
      </body>
    </html>
  );
}
