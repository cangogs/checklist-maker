import { createServerClient } from "@/lib/supabase/server";
import SearchBar from "@/components/SearchBar";
import AIPromptForm from "@/components/AIPromptForm";
import CategoryCard from "@/components/CategoryCard";
import Link from "next/link";

export default async function Home() {
  const supabase = createServerClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name, slug, description, sort_order")
    .order("sort_order");

  const { data: popularChecklists } = await supabase
    .from("checklists")
    .select("slug, title")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(10);

  // Get checklist counts per category
  const categoryIds = categories?.map((c) => c.id) || [];
  const counts: Record<string, number> = {};
  if (categoryIds.length > 0) {
    const { data: countData } = await supabase
      .from("checklists")
      .select("category_id")
      .eq("is_published", true)
      .in("category_id", categoryIds);

    countData?.forEach((row) => {
      if (row.category_id) {
        counts[row.category_id] = (counts[row.category_id] || 0) + 1;
      }
    });
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <section className="mb-16">
        <h1 className="text-3xl font-bold tracking-tight mb-3">
          Checklist Maker
        </h1>
        <p className="text-gray-600 mb-8 text-lg">
          Create checklists for any project. Search our library or let AI build
          one for you.
        </p>

        <div className="mb-8">
          <SearchBar />
        </div>

        <div>
          <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">
            Generate with AI
          </h2>
          <AIPromptForm />
        </div>
      </section>

      {categories && categories.length > 0 && (
        <section className="mb-16">
          <h2 className="text-xl font-semibold mb-6">Browse by Category</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                name={cat.name}
                slug={cat.slug}
                description={cat.description}
                checklistCount={counts[cat.id] || 0}
              />
            ))}
          </div>
        </section>
      )}

      {popularChecklists && popularChecklists.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold mb-4">Popular Checklists</h2>
          <ul className="space-y-2">
            {popularChecklists.map((cl) => (
              <li key={cl.slug}>
                <Link
                  href={`/checklist/${cl.slug}`}
                  className="text-sm hover:underline"
                >
                  {cl.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
