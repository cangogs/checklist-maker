import Link from "next/link";

interface CategoryCardProps {
  name: string;
  slug: string;
  description: string | null;
  checklistCount?: number;
}

export default function CategoryCard({
  name,
  slug,
  description,
  checklistCount,
}: CategoryCardProps) {
  return (
    <Link
      href={`/category/${slug}`}
      className="block border border-gray-200 p-4 hover:border-black transition-colors"
    >
      <h3 className="font-medium mb-1">{name}</h3>
      {description && (
        <p className="text-sm text-gray-500 line-clamp-2">{description}</p>
      )}
      {checklistCount !== undefined && (
        <p className="text-xs text-gray-400 mt-2">
          {checklistCount} checklist{checklistCount !== 1 ? "s" : ""}
        </p>
      )}
    </Link>
  );
}
