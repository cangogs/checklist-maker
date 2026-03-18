import { Metadata } from "next";
import { notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import Link from "next/link";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getCategory(slug: string) {
  const supabase = createServerClient();
  const { data: category } = await supabase
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!category) return null;

  const { data: checklists } = await supabase
    .from("checklists")
    .select("slug, title, description, items")
    .eq("category_id", category.id)
    .eq("is_published", true)
    .order("title");

  return { category, checklists: checklists || [] };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCategory(slug);

  if (!result) {
    return { title: "Not Found" };
  }

  return {
    title: `${result.category.name} Checklists`,
    description:
      result.category.description ||
      `Browse ${result.checklists.length} checklists in the ${result.category.name} category.`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const result = await getCategory(slug);

  if (!result) {
    notFound();
  }

  const { category, checklists } = result;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-gray-900">{category.name}</span>
      </nav>

      <h1 className="text-2xl font-bold tracking-tight mb-2">
        {category.name} Checklists
      </h1>
      {category.description && (
        <p className="text-gray-600 mb-8">{category.description}</p>
      )}

      {checklists.length === 0 ? (
        <p className="text-gray-500">No checklists in this category yet.</p>
      ) : (
        <ul className="divide-y divide-gray-100">
          {checklists.map(
            (cl: {
              slug: string;
              title: string;
              description: string | null;
              items: { text: string; order: number }[];
            }) => (
              <li key={cl.slug}>
                <Link
                  href={`/checklist/${cl.slug}`}
                  className="block py-4 hover:bg-gray-50 -mx-3 px-3 transition-colors"
                >
                  <h2 className="font-medium">{cl.title}</h2>
                  {cl.description && (
                    <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                      {cl.description}
                    </p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    {cl.items?.length || 0} items
                  </p>
                </Link>
              </li>
            )
          )}
        </ul>
      )}
    </div>
  );
}
