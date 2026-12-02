"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Settings } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ACCOUNT_NAV, isActivePath } from "./accountNav";
import StatusPill from "./StatusPill";

export default function AccountSidebar() {
  const { user, isAdmin, isVendor, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  if (!user) return null;

  const initial = (user.email_masked || "U").charAt(0).toUpperCase();
  const navItems = ACCOUNT_NAV.map((item) =>
    item.href === "/account/seller" && isVendor
      ? {
          ...item,
          href: "/vendor",
          label: "Vendor Panel",
          description: "Manage your store, payouts and warehouses.",
        }
      : item,
  );

  return (
    <aside className="lg:sticky lg:top-6 lg:self-start">
      <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-sm">
        {/* Identity */}
        <div className="flex items-center gap-3 border-b border-ink-100 pb-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-lg font-bold text-white">
            {initial}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink-800">
              {user.email_masked || "Account"}
            </p>
            <StatusPill
              ok={user.status === "ACTIVE"}
              label={user.status}
              className="mt-1"
            />
          </div>
        </div>

        {/* Navigation */}
        <nav
          aria-label="Account sections"
          className="-mx-1 mt-3 flex gap-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
        >
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = isActivePath(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-500 ${
                  active
                    ? "bg-brand-50 text-brand-700"
                    : "text-ink-600 hover:bg-ink-50 hover:text-ink-800"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="mt-3 flex flex-wrap gap-1 border-t border-ink-100 pt-3 lg:flex-col">
          {isAdmin && (
            <Link
              href="/admin"
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-ink-600 transition-colors hover:bg-ink-50 hover:text-ink-800"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              Admin panel
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}
