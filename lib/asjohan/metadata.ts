import type { Metadata } from "next";

type Page = {
  path: string;
  title: string;
  description: string;
  type?: "website" | "profile" | "article";
  cover?: string | null;
};

// Every public link should describe its own destination. Only a project can
// substitute its original cover for the shared A.S.J. portrait.
export function portfolioMetadata({ path, title, description, type = "website", cover }: Page): Metadata {
  const image = cover && !cover.includes("placeholder") &&
    (cover.startsWith("/media/") || cover.startsWith("https://"))
    ? { url: cover.split("#")[0], alt: title }
    : { url: "/opengraph-image", width: 1200, height: 630, alt: "Johan Alvarez" };
  const headline = `${title} | Johan Alvarez`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, title: headline, description, url: path, siteName: "A.S. Johan", images: [image] },
    twitter: { card: "summary_large_image", title: headline, description, images: [image] },
  };
}
