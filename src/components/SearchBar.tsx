"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { createBrowserClient } from "@/lib/supabase/client";

interface SearchResult {
  slug: string;
  title: string;
}

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      const supabase = createBrowserClient();
      const { data } = await supabase
        .from("checklists")
        .select("slug, title")
        .eq("is_published", true)
        .ilike("title", `%${query}%`)
        .limit(8);

      if (data) {
        setResults(data);
        setOpen(true);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative w-full">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search checklists..."
        className="w-full border border-gray-300 px-4 py-3 text-base focus:outline-none focus:border-black transition-colors"
      />
      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 z-10">
          {results.map((r) => (
            <Link
              key={r.slug}
              href={`/checklist/${r.slug}`}
              className="block px-4 py-2.5 hover:bg-gray-50 text-sm border-b border-gray-100 last:border-b-0"
              onClick={() => setOpen(false)}
            >
              {r.title}
            </Link>
          ))}
        </div>
      )}
      {open && results.length === 0 && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 bg-white border border-gray-300 border-t-0 z-10 px-4 py-3 text-sm text-gray-500">
          No checklists found
        </div>
      )}
    </div>
  );
}
