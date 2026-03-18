import { MetadataRoute } from "next";
import { createServerClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const supabase = createServerClient();

  const { data: checklists } = await supabase
    .from("checklists")
    .select("slug, created_at")
    .eq("is_published", true);

  const { data: categories } = await supabase
    .from("categories")
    .select("slug");

  const checklistUrls: MetadataRoute.Sitemap = (checklists || []).map((c) => ({
    url: `${siteUrl}/checklist/${c.slug}`,
    lastModified: c.created_at,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const categoryUrls: MetadataRoute.Sitemap = (categories || []).map((c) => ({
    url: `${siteUrl}/category/${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [
    {
      url: siteUrl,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/generate`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...categoryUrls,
    ...checklistUrls,
  ];
}
