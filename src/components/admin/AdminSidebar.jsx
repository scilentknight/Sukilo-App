"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ADMIN_NAV } from "@/lib/nav";
import { displayName, initials } from "@/lib/format";

export default function AdminSidebar({ collapsed, mobileOpen, onNavigate }) {
  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={onNavigate}
          className="fixed inset-0 z-30 bg-ink-900/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-gray-200 bg-gray-100 transition-[width,transform] duration-200 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
          mobileOpen ? "translate-x-0 shadow-xl" : "-translate-x-full"
        } ${collapsed ? "md:w-[76px]" : "md:w-64"}`}
      >
        <div
          className={`flex h-16 shrink-0 items-center gap-3 border-b border-ink-100 ${
            collapsed ? "md:justify-center md:px-2" : "px-5"
          }`}
        >
          <Link
            href="/"
            className="order-1 shrink-0 group perspective-[1000px]"
          >
            <Image
              src="/Sukilo-Logo-NoBg.png"
              alt="Sukilo"
              width={616}
              height={260}
              priority
              className="
                         h-7 w-auto sm:h-8 md:h-10
                         rounded
                         bg-red-500
                         shadow-[0_4px_0_#991b1b,0_8px_15px_rgba(0,0,0,0.35)]
                         transition-all duration-300 ease-out
                         group-hover:-translate-y-1
                         group-hover:rotate-x-6
                         group-hover:shadow-[0_8px_0_#991b1b,0_14px_22px_rgba(0,0,0,0.35)]
                         active:translate-y-1
                         active:shadow-[0_1px_0_#991b1b,0_3px_5px_rgba(0,0,0,0.3)]
                         "
            />
          </Link>
        </div>

        <nav className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-3 py-5">
          {ADMIN_NAV.map((group, index) => (
            <div key={group.title ?? `group-${index}`} className="space-y-1">
              {group.title && (
                <p
                  className={`px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-400 ${
                    collapsed ? "md:hidden" : ""
                  }`}
                >
                  {group.title}
                </p>
              )}
              {group.items.map((item) => (
                <SidebarLink
                  key={item.href}
                  item={item}
                  collapsed={collapsed}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          ))}
        </nav>

        {/* <div
          className={`border-t border-ink-100 p-3 ${collapsed ? "md:px-2" : ""}`}
        >
          <SidebarAccount collapsed={collapsed} />
        </div> */}
      </aside>
    </>
  );
}

function SidebarLink({ item, collapsed, onNavigate }) {
  const { href, exact, label, icon: Icon } = item;
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname.startsWith(href);

  return (
    <Link
      href={href}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      aria-current={active ? "page" : undefined}
      className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        collapsed ? "md:justify-center md:px-2" : ""
      } ${
        active
          ? "bg-brand-50 text-brand-700"
          : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
      }`}
    >
      <Icon
        size={18}
        strokeWidth={active ? 2.2 : 1.8}
        className={
          active ? "text-brand-600" : "text-ink-400 group-hover:text-ink-600"
        }
      />
      <span className={`truncate ${collapsed ? "md:hidden" : ""}`}>
        {label}
      </span>
    </Link>
  );
}
