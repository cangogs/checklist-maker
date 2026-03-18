import { Metadata } from "next";
import { notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { Checklist, Category } from "@/lib/types";
import ChecklistView from "@/components/ChecklistView";
import Link from "next/link";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getChecklist(slug: string) {
  const supabase = createServerClient();
  const { data } = await supabase
    .from("checklists")
    .select("*, categories(*)")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  return data as (Checklist & { categories: Category | null }) | null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const checklist = await getChecklist(slug);

  if (!checklist) {
    return { title: "Not Found" };
  }

  const title = checklist.meta_title || `${checklist.title} Checklist`;
  const description =
    checklist.meta_description ||
    checklist.description ||
    `A complete ${checklist.title.toLowerCase()} checklist with ${checklist.items.length} items.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
    },
  };
}

export default async function ChecklistPage({ params }: Props) {
  const { slug } = await params;
  const checklist = await getChecklist(slug);

  if (!checklist) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: checklist.title,
    description: checklist.description,
    step: checklist.items.map((item, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      text: item.text,
    })),
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        {checklist.categories && (
          <>
            <span className="mx-2">/</span>
            <Link
              href={`/category/${checklist.categories.slug}`}
              className="hover:underline"
            >
              {checklist.categories.name}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="text-gray-900">{checklist.title}</span>
      </nav>

      <article>
        <h1 className="text-2xl font-bold tracking-tight mb-2">
          {checklist.title}
        </h1>
        {checklist.description && (
          <p className="text-gray-600 mb-8">{checklist.description}</p>
        )}
        <ChecklistView
          title={checklist.title}
          description={checklist.description}
          items={checklist.items}
        />
      </article>
    </div>
  );
}
