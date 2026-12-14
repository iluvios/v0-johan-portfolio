import type { Metadata } from "next";
import { portfolioMetadata } from "@/lib/asjohan/metadata";
import { notFound } from "next/navigation";
import { NotePage } from "@/components/asjohan/notes";
import { notes } from "@/lib/asjohan/notes";
import { readPortfolio } from "@/lib/asjohan/public-projects";
import { getServerLanguage, getServerSite } from "@/lib/tenant-server";

type Props = { params: Promise<{ slug: string }> };

async function getNote({ params }: Props) {
  if ((await getServerSite()) !== "asjohan") notFound();
  const { slug } = await params;
  const note = notes.find((item) => item.slug === slug);
  if (!note) notFound();
  const project = note.projectId ? (await readPortfolio(note.projectId))[0] : undefined;
  if (note.projectId && !project) notFound();
  return { note, project };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { note } = await getNote(props);
  const { title, lead } = note.copy[await getServerLanguage()];
  return portfolioMetadata({ path: `/notes/${note.slug}`, type: "article", title, description: lead });
}

export default async function Page(props: Props) {
  const { note, project } = await getNote(props);
  return <NotePage note={note} project={project} />;
}
