"use client";

import { useDeferredValue, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Project } from "@/lib/projects";
import { X } from "lucide-react";
import { skills, projectSkills } from "@/lib/asjohan/skills";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useProjects, usePortfolioCopy } from "@/lib/portfolio";
import { useSite } from "@/contexts/site-context";
import { personalProject } from "@/lib/asjohan/personal-projects";
import {
  PageIntro,
  SearchControl,
  ProjectCard,
  ContentLoading,
  ContentEmpty,
  ContactInvitation,
} from "@/components/portfolio-ui";
import { Reveal } from "@/components/portfolio-motion";

function searchText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export default function ProjectBrowser({ initial }: { initial?: Project[] }) {
  const { copy, categoryName, language } = usePortfolioCopy();
  const { isAgency } = useSite();
  const { data: catalog = [], isLoading, error, mutate } = useProjects(initial);
  const projects = isAgency
    ? catalog
    : catalog.map((project) => personalProject(project, language));
  const params = useSearchParams();
  const [agencyCategory, setAgencyCategory] = useState("all");
  const [search, setSearch] = useState(isAgency ? "" : params.get("q") ?? "");
  const order = !isAgency && params.get("sort") === "name" ? "name" : "relevance";
  const skill = !isAgency && skills.find((item) => item.key === params.get("skill"));
  const es = language === "es";
  // A copied link or the browser's Back action should restore the same shortlist.
  function setFilters(patch: Record<string, string>) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(patch)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    window.history.replaceState(null, "", url);
  }
  const query = useDeferredValue(isAgency ? search.trim().toLocaleLowerCase() : searchText(search));
  const categories = Array.from(
    new Set(
      projects
        .map((project) => project.category)
        .filter((value): value is string => Boolean(value)),
    ),
  );
  const category = isAgency ? agencyCategory : categories.find((item) => item === params.get("category")) ?? "all";
  const filtered = projects.filter((project, index) => {
    if (category !== "all" && project.category !== category) return false;
    if (skill && !projectSkills(project.id).includes(skill)) return false;
    if (!query) return true;
    const fields = [
      project.title,
      project.client,
      project.description,
      project.impact,
      project.category,
      ...project.tags,
    ];
    if (isAgency) {
      return fields.some((value) => value?.toLocaleLowerCase().includes(query));
    }
    // Include both the localized names and the original tool and skill names.
    const original = catalog[index];
    fields.push(
      project.category && categoryName(project.category),
      project.case_study?.role ?? null,
      ...(project.case_study?.work ?? []),
      ...projectSkills(project.id).flatMap((item) => [item.en, item.es]),
      original.client,
      ...original.tags,
      ...(original.case_study?.work ?? []),
    );
    return fields.some((value) => value && searchText(value).includes(query));
  });
  if (!isAgency && order === "name") {
    filtered.sort((a, b) => a.title.localeCompare(b.title, language, { sensitivity: "base" }));
  }
  const hasFilters = Boolean(search || skill || category !== "all");
  function reset() {
    setSearch("");
    if (isAgency) setAgencyCategory("all");
    else setFilters({ category: "", q: "", skill: "", sort: "" });
  }
  return (
    <div className="page-shell">
      <div className={isAgency ? "listing-head" : "listing-head johan-catalog"}>
        <PageIntro
          eyebrow={isAgency ? copy.selected : copy.projectLabel}
          title={copy.projectsTitle}
          accentWords={isAgency ? 0 : 1}
          description={copy.projectsIntro}
          compact
        />
        <div className="listing-toolbar">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <SearchControl
              label={copy.searchProjects}
              value={search}
              onChange={(value) => {
                setSearch(value);
                if (!isAgency) setFilters({ q: value });
              }}
            />
            {!isAgency && (
              <select className="asj-filter" aria-label={es ? "Filtrar por habilidad" : "Filter by skill"}
                value={skill ? skill.key : ""} onChange={(event) => setFilters({ skill: event.target.value })}>
                <option value="">{es ? "Habilidades" : "All skills"}</option>
                {skills.map((item) => <option value={item.key} key={item.key}>{item[language]}</option>)}
              </select>
            )}
            <div className={isAgency ? undefined : "johan-catalog-controls"}>
              {isAgency && (
                <p role="status" className="text-sm text-muted-foreground">
                  {isLoading ? copy.loading : `${filtered.length} ${filtered.length === 1 ? copy.result : copy.results}`}
                </p>
              )}
              {!isAgency && (
                <select
                  aria-label={copy.projectOrder}
                  value={order}
                  onChange={(event) => setFilters({ sort: event.target.value === "name" ? "name" : "" })}
                >
                  <option value="relevance">{copy.relevant}</option>
                  <option value="name">{copy.alphabetical}</option>
                </select>
              )}
            </div>
          </div>
          {!isAgency && (
            <select className="asj-category" aria-label={copy.filter} value={category}
              onChange={(event) => setFilters({ category: event.target.value === "all" ? "" : event.target.value })}>
              <option value="all">{es ? "Todas las categorías" : "All categories"}</option>
              {categories.map((value) => <option key={value} value={value}>{categoryName(value)}</option>)}
            </select>
          )}
          <div className="filter-scroll">
            <ToggleGroup
              type="single"
              value={category}
              onValueChange={(value) => {
                if (!value) return;
                if (isAgency) setAgencyCategory(value);
                else setFilters({ category: value === "all" ? "" : value });
              }}
              aria-label={copy.filter}
              className="w-max justify-start gap-2"
            >
              <ToggleGroupItem value="all">{copy.all}</ToggleGroupItem>
              {categories.map((value) => (
                <ToggleGroupItem key={value} value={value}>
                  {categoryName(value)}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </div>
      </div>
      {!isAgency && (
        <div className="asj-result-count">
          <p role="status" aria-live="polite" className="asj-label">
            {isLoading ? copy.loading : `${filtered.length} ${filtered.length === 1 ? copy.result : copy.results}`}
          </p>
          {hasFilters && (
            <button type="button" className="asj-link" onClick={reset}>
              <X size={16} aria-hidden="true" /> {copy.reset}
            </button>
          )}
        </div>
      )}
      {isLoading ? (
        <ContentLoading />
      ) : error ? (
        <ContentEmpty error onReset={() => mutate()} />
      ) : filtered.length ? (
        <div className="project-grid project-grid--flat">
          {filtered.map((project, i) => (
            <Reveal key={project.id}>
              <ProjectCard project={project} index={i} />
            </Reveal>
          ))}
        </div>
      ) : (
        <ContentEmpty
          filtered={hasFilters}
          onReset={hasFilters ? reset : undefined}
        />
      )}
      <div className="section">
        <ContactInvitation />
      </div>
    </div>
  );
}
