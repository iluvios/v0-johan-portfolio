import type { Metadata } from "next";
import { portfolioMetadata } from "@/lib/asjohan/metadata";
import { notFound } from "next/navigation";
import Link from "next/link";
import { NoteList } from "@/components/asjohan/notes";
import { ContactInvitation } from "@/components/portfolio-ui";
import { availableNotes } from "@/lib/asjohan/notes";
import { readPortfolio } from "@/lib/asjohan/public-projects";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";
import { getBlogPosts } from "@/lib/blog";

export async function generateMetadata(): Promise<Metadata> {
  if ((await getServerSite()) !== "asjohan") notFound();
  const es = (await getServerLanguage()) === "es";
  return portfolioMetadata({
    path: "/notes",
    title: es ? "Notas de marketing" : "Marketing notes",
    description: es
      ? "Johan Alvarez escribe sobre campañas, ventas B2B, medición e inteligencia artificial."
      : "Field notes from Johan Alvarez on growth experiments, B2B sales, measurement and AI.",
  });
}

export default async function NotesPage() {
  if ((await getServerSite()) !== "asjohan") notFound();
  const entries = availableNotes(await readPortfolio());
  const articles = await getBlogPosts();
  return (
    <>
      <NoteList entries={entries} />
      <div className="page-shell pb-16">
        {!!articles.length && (
          <Link href="/articles" className="asj-link mb-8">
            {(await getServerLanguage()) === "es" ? "Todos los artículos" : "All articles"}
          </Link>
        )}
        <ContactInvitation />
      </div>
    </>
  );
}
