import { createClient } from "@supabase/supabase-js";
import topics from "./seed-topics.json";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const categoryDescriptions: Record<string, string> = {
  business: "Checklists for starting, managing, and growing your business.",
  marketing: "Plan and execute marketing campaigns and strategies.",
  technology: "Software, hardware, and IT project checklists.",
  home: "Home improvement, maintenance, and organization checklists.",
  travel: "Packing lists and travel planning checklists.",
  health: "Health, wellness, and medical preparation checklists.",
  finance: "Budgeting, investing, and financial planning checklists.",
  education: "School, study, and learning-related checklists.",
  events: "Event planning and party preparation checklists.",
  cooking: "Meal prep, recipes, and kitchen organization checklists.",
  fitness: "Workout plans, training, and fitness goal checklists.",
  pets: "Pet care, adoption, and setup checklists.",
  parenting: "Child care, family activities, and parenting checklists.",
  career: "Job search, professional development, and career checklists.",
  automotive: "Vehicle maintenance, buying, and road trip checklists.",
  legal: "Legal document and process preparation checklists.",
  sustainability: "Eco-friendly living and sustainability checklists.",
  creative: "Art, writing, and creative project checklists.",
  safety: "Emergency preparedness and safety checklists.",
};

async function seedCategories() {
  const categoryNames = Object.keys(topics);

  console.log(`Seeding ${categoryNames.length} categories...`);

  for (let i = 0; i < categoryNames.length; i++) {
    const slug = categoryNames[i];
    const name = slug.charAt(0).toUpperCase() + slug.slice(1);

    const { error } = await supabase.from("categories").upsert(
      {
        name,
        slug,
        description: categoryDescriptions[slug] || null,
        sort_order: i,
      },
      { onConflict: "slug" }
    );

    if (error) {
      console.error(`Error seeding category "${slug}":`, error.message);
    } else {
      console.log(`  Seeded category: ${name}`);
    }
  }

  console.log("Done seeding categories.");
}

seedCategories();
