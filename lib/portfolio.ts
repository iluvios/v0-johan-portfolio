"use client";

import useSWR from "swr";
import { useLanguage } from "@/contexts/language-context";
import { useSite } from "@/contexts/site-context";
import { getProjects, getFeaturedProjects, getProject, type Project } from "@/lib/projects";
import { getBlogPosts, getBlogPost } from "@/lib/blog";
import { rankProjects } from "@/lib/asjohan/project-relevance";
import {
  portfolioCopy,
  agencyPortfolioOverrides,
  type Language,
  type PortfolioCopy,
} from "@/lib/i18n";

// Project categories are stored in English; Spanish visitors see them translated.
const CATEGORY_ES: Record<string, string> = {
  "Growth marketing": "Growth marketing",
  Websites: "Sitios web",
  "Apps & platforms": "Apps y plataformas",
  "Online stores": "Tiendas online",
};

export function usePortfolioCopy() {
  const { language } = useLanguage();
  const { isAgency } = useSite();
  const base = portfolioCopy[language];
  const copy: PortfolioCopy = isAgency
    ? {
        ...base,
        ...agencyPortfolioOverrides[language],
        caseStudy: {
          ...base.caseStudy,
          ...(agencyPortfolioOverrides[language].caseStudy ?? {}),
        },
      }
    : base;
  const categoryName = (value: string) => {
    if (language !== "es") return value;
    if (!isAgency && value === "Growth marketing") return "Marketing de crecimiento";
    return CATEGORY_ES[value] ?? value;
  };
  return { copy, language, categoryName };
}

export function useProjects(initial?: Project[]) {
  const { site } = useSite();
  return useSWR(initial ? null : ["portfolio-projects", site], async () => {
    const projects = await getProjects(undefined, { site });
    return site === "asjohan" ? rankProjects(projects) : projects;
  }, { fallbackData: initial });
}

export function useFeaturedProjects() {
  const { site } = useSite();
  return useSWR(["portfolio-featured-projects", site], () =>
    getFeaturedProjects(site),
  );
}

export function useProject(id: number, initial?: Project) {
  const { site } = useSite();
  return useSWR(initial ? null : ["portfolio-project", site, id], () =>
    Number.isSafeInteger(id) && id > 0
      ? getProject(id, site)
      : Promise.resolve(null),
    { fallbackData: initial },
  );
}

export const useArticles = () => useSWR("portfolio-articles", getBlogPosts);
export const useArticle = (id: string) =>
  useSWR(["portfolio-article", id], () => getBlogPost(id));

export function formatDate(date: string, language: Language) {
  const value = new Date(date);
  return Number.isNaN(value.getTime())
    ? ""
    : value.toLocaleDateString(language === "es" ? "es-CO" : "en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
}

export function readTimeLabel(value: string, language: Language) {
  return language === "es"
    ? value.replace(/min read/i, "min de lectura")
    : value;
}

export function safeWebsite(value: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}
