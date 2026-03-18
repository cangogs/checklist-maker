"use client";

import { useState } from "react";
import { ChecklistItem } from "@/lib/types";

interface CopyButtonProps {
  title: string;
  items: ChecklistItem[];
  checked: Set<number>;
}

export default function CopyButton({ title, items, checked }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const lines = items.map(
      (item) =>
        `${checked.has(item.order) ? "[x]" : "[ ]"} ${item.text}`
    );
    const text = `${title}\n\n${lines.join("\n")}`;

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="text-sm border border-gray-300 px-3 py-1.5 hover:bg-gray-50 transition-colors"
    >
      {copied ? "Copied!" : "Copy"}
    </button>
  );
}
