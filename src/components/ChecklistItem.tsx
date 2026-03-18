"use client";

interface ChecklistItemProps {
  text: string;
  checked: boolean;
  onChange: () => void;
}

export default function ChecklistItem({
  text,
  checked,
  onChange,
}: ChecklistItemProps) {
  return (
    <li className="flex items-start gap-3 py-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-black"
      />
      <span className={checked ? "line-through text-gray-400" : ""}>{text}</span>
    </li>
  );
}
