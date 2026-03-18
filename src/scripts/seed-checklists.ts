import { createClient } from "@supabase/supabase-js";
import OpenAI from "openai";
import topics from "./seed-topics.json";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateChecklistItems(topic: string, category: string) {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: `You are a checklist generator. Given a topic and category, return a JSON object with:
- description (string): A brief 1-2 sentence description of what this checklist covers
- meta_title (string): An SEO-friendly page title, under 60 characters
- meta_description (string): An SEO meta description, under 155 characters
- items (array): An array of objects, each with "text" (string, actionable item) and "order" (number, starting at 1)

Generate 10-20 actionable, specific checklist items. Each item should be a clear task.
Return ONLY valid JSON.`,
      },
      {
        role: "user",
        content: `Create a checklist for: "${topic}" in the "${category}" category.`,
      },
    ],
    response_format: { type: "json_object" },
    temperature: 0.7,
    max_tokens: 1500,
  });

  const content = completion.choices[0].message.content;
  if (!content) throw new Error("No response");
  return JSON.parse(content);
}

async function seedChecklists() {
  // Get categories from DB
  const { data: categories } = await supabase
    .from("categories")
    .select("id, slug");

  if (!categories || categories.length === 0) {
    console.error(
      "No categories found. Run seed-categories.ts first."
    );
    process.exit(1);
  }

  const categoryMap = new Map(categories.map((c) => [c.slug, c.id]));
  const allTopics = Object.entries(topics as Record<string, string[]>);

  let total = 0;
  let success = 0;
  let failed = 0;

  for (const [categorySlug, topicList] of allTopics) {
    const categoryId = categoryMap.get(categorySlug);
    if (!categoryId) {
      console.warn(`Category "${categorySlug}" not found in DB, skipping.`);
      continue;
    }

    console.log(
      `\nSeeding ${topicList.length} checklists for "${categorySlug}"...`
    );

    for (const topic of topicList) {
      total++;
      const slug = slugify(topic);

      // Check if already exists
      const { data: existing } = await supabase
        .from("checklists")
        .select("id")
        .eq("slug", slug)
        .single();

      if (existing) {
        console.log(`  Skipping (exists): ${topic}`);
        success++;
        continue;
      }

      try {
        const generated = await generateChecklistItems(topic, categorySlug);

        const { error } = await supabase.from("checklists").insert({
          slug,
          title: topic,
          description: generated.description,
          category_id: categoryId,
          items: generated.items,
          meta_title: generated.meta_title,
          meta_description: generated.meta_description,
          is_published: true,
        });

        if (error) {
          console.error(`  Error inserting "${topic}":`, error.message);
          failed++;
        } else {
          console.log(`  Seeded: ${topic} (${generated.items.length} items)`);
          success++;
        }

        // Rate limit courtesy
        await sleep(200);
      } catch (err) {
        console.error(
          `  Error generating "${topic}":`,
          err instanceof Error ? err.message : err
        );
        failed++;
        await sleep(500);
      }
    }
  }

  console.log(
    `\nDone. Total: ${total}, Success: ${success}, Failed: ${failed}`
  );
}

seedChecklists();
