import { Metadata } from "next";
import AIPromptForm from "@/components/AIPromptForm";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Checklist Generator",
  description:
    "Generate custom checklists with AI. Describe what you need and get a complete, actionable checklist in seconds.",
};

export default function GeneratePage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <nav className="text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-gray-900">AI Generator</span>
      </nav>

      <h1 className="text-2xl font-bold tracking-tight mb-2">
        AI Checklist Generator
      </h1>
      <p className="text-gray-600 mb-8">
        Describe the checklist you need and AI will create it for you.
      </p>

      <AIPromptForm />
    </div>
  );
}
