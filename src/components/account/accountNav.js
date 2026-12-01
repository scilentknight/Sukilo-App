import {
  LayoutDashboard,
  User,
  Package,
  MapPin,
  ShieldCheck,
  Store,
} from "lucide-react";

// Single source of truth for the sidebar AND the page header.
export const ACCOUNT_NAV = [
  {
    href: "/account",
    label: "Overview",
    description: "A quick look at your account.",
    icon: LayoutDashboard,
  },
  {
    href: "/account/profile",
    label: "Profile",
    description: "Your personal information and roles.",
    icon: User,
  },
  {
    href: "/account/orders",
    label: "Orders",
    description: "Track and review your purchases.",
    icon: Package,
  },
  {
    href: "/account/addresses",
    label: "Addresses",
    description: "Manage where your orders are delivered.",
    icon: MapPin,
  },
  {
    href: "/account/security",
    label: "Security",
    description: "Password, verification and sign-in activity.",
    icon: ShieldCheck,
  },
  {
    href: "/account/seller",
    label: "Seller",
    description: "Sell your products on Sukilo.",
    icon: Store,
  },
];

export function isActivePath(pathname, href) {
  if (href === "/account") return pathname === "/account";
  return pathname === href || pathname.startsWith(`${href}/`);
}
