"use client";

import { usePathname } from "next/navigation";
import { ACCOUNT_NAV, isActivePath } from "./accountNav";

// Shared page header: reads the current route and shows its title + description.
export default function AccountHeader() {
  const pathname = usePathname();
  const current = ACCOUNT_NAV.find((item) => isActivePath(pathname, item.href));

  if (!current) return null;

  return (
    <header className="mb-6">
      <h1 className="text-2xl font-bold text-ink-800">{current.label}</h1>
      <p className="mt-1 text-sm text-ink-500">{current.description}</p>
    </header>
  );
}
