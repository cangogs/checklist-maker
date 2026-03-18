"use client";

import { useState } from "react";
import { ChecklistItem } from "@/lib/types";
import ChecklistView from "./ChecklistView";

interface GeneratedChecklist {
  title: string;
  description: string;
  items: ChecklistItem[];
}

export default function AIPromptForm() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedChecklist | null>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || prompt.length < 3) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to generate checklist");
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the checklist you need... (e.g., &quot;SEO migration checklist for moving a website to a new domain&quot;)"
          rows={3}
          maxLength={500}
          className="w-full border border-gray-300 px-4 py-3 text-base resize-none focus:outline-none focus:border-black transition-colors"
        />
        <button
          type="submit"
          disabled={loading || prompt.length < 3}
          className="bg-black text-white px-6 py-2.5 text-sm font-medium hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? "Generating..." : "Generate Checklist"}
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-gray-600">{error}</p>}

      {loading && (
        <div className="mt-8 space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-4 w-4 bg-gray-200 animate-pulse" />
              <div
                className="h-4 bg-gray-200 animate-pulse"
                style={{ width: `${60 + Math.random() * 30}%` }}
              />
            </div>
          ))}
        </div>
      )}

      {result && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-2">{result.title}</h2>
          {result.description && (
            <p className="text-gray-600 mb-6">{result.description}</p>
          )}
          <ChecklistView
            title={result.title}
            description={result.description}
            items={result.items}
          />
        </div>
      )}
    </div>
  );
}
