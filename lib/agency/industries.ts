import industries from "@/docs/energy-media/copy/industries.json";

export { industries };
export const INDUSTRY_SLUGS = industries.map(({ slug }) => slug);
export const getIndustry = (slug: string) => industries.find((item) => item.slug === slug);
