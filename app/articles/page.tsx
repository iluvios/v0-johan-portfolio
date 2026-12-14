import type { Metadata } from "next";
import ArticleBrowser from "@/components/article-browser";
import { redirect } from "next/navigation";
import { getBlogPosts } from "@/lib/blog";
import { getServerSite } from "@/lib/tenant-server";

export const metadata: Metadata = {
  title: "Notes",
  description:
    "Ideas on marketing, technology, and the things Johan Alvarez learns along the way.",
};

export default async function ArticlesPage() {
  if ((await getServerSite()) === "asjohan" && !(await getBlogPosts()).length) redirect("/notes");
  return <ArticleBrowser />;
}
