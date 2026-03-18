import Link from "next/link";

export default function Header() {
  return (
    <header className="border-b border-gray-200">
      <div className="mx-auto max-w-3xl px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Checklist Maker
        </Link>
        <nav className="flex gap-6 text-sm">
          <Link href="/generate" className="hover:underline">
            AI Generator
          </Link>
        </nav>
      </div>
    </header>
  );
}
