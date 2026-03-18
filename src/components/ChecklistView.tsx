"use client";

import { useState } from "react";
import { ChecklistItem as ChecklistItemType } from "@/lib/types";
import ChecklistItem from "./ChecklistItem";
import CopyButton from "./CopyButton";

interface ChecklistViewProps {
  title: string;
  description?: string | null;
  items: ChecklistItemType[];
}

export default function ChecklistView({
  title,
  description,
  items,
}: ChecklistViewProps) {
  const [checked, setChecked] = useState<Set<number>>(new Set());

  const toggle = (order: number) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(order)) {
        next.delete(order);
      } else {
        next.add(order);
      }
      return next;
    });
  };

  const sorted = [...items].sort((a, b) => a.order - b.order);
  const completedCount = checked.size;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          {completedCount} / {items.length} completed
        </p>
        <CopyButton title={title} items={sorted} checked={checked} />
      </div>
      <ol className="space-y-0 divide-y divide-gray-100">
        {sorted.map((item) => (
          <ChecklistItem
            key={item.order}
            text={item.text}
            checked={checked.has(item.order)}
            onChange={() => toggle(item.order)}
          />
        ))}
      </ol>
    </div>
  );
}
