// "use client";

// import Link from "next/link";
// import {
//   Mail,
//   Phone,
//   KeyRound,
//   ShoppingBag,
//   Package,
//   Store,
//   ChevronRight,
// } from "lucide-react";
// import { useAuth } from "@/context/AuthContext";
// import { formatDate } from "@/lib/account/format";
// import Card from "../Card";
// import StatTile from "../StatTile";
// import StatusPill from "../StatusPill";

// export default function OverviewTab() {
//   const { user, roles } = useAuth();
//   if (!user) return null;

//   const initial = (user.email_masked || "U").charAt(0).toUpperCase();
//   const steps = [
//     { label: "Verify your email", done: !!user.email_verified, icon: Mail },
//     { label: "Verify your phone", done: !!user.phone_verified, icon: Phone },
//   ];
//   const doneCount = steps.filter((s) => s.done).length;
//   const percent = Math.round((doneCount / steps.length) * 100);

//   return (
//     <div className="grid gap-6">
//       <div className="flex items-center gap-4 rounded-2xl bg-brand-600 p-6 text-white">
//         <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/20 text-2xl font-bold">
//           {initial}
//         </div>
//         <div className="min-w-0">
//           <p className="text-sm text-white/80">Welcome back</p>
//           <p className="truncate text-xl font-semibold">
//             {user.email_masked || "Your account"}
//           </p>
//         </div>
//       </div>

//       <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
//         <StatTile label="Member since" value={formatDate(user.created_at)} />
//         <StatTile
//           label="Last login"
//           value={formatDate(user.last_login_at, true)}
//         />
//         <StatTile label="Roles" value={roles.length || "—"} />
//       </div>

//       <Card title="Account setup">
//         <div className="mb-4 flex items-center justify-between text-sm">
//           <span className="text-ink-600">
//             {doneCount} of {steps.length} steps complete
//           </span>
//           <span className="font-semibold text-ink-800">{percent}%</span>
//         </div>
//         <div
//           className="mb-5 h-2 overflow-hidden rounded-full bg-ink-100"
//           role="progressbar"
//           aria-valuenow={percent}
//           aria-valuemin={0}
//           aria-valuemax={100}
//           aria-label="Account setup progress"
//         >
//           <div
//             className="h-full rounded-full bg-emerald-500 transition-all"
//             style={{ width: `${percent}%` }}
//           />
//         </div>
//         <ul className="grid gap-2">
//           {steps.map(({ label, done, icon: Icon }) => (
//             <li
//               key={label}
//               className="flex items-center gap-3 rounded-xl bg-ink-50 px-4 py-3"
//             >
//               <Icon className="h-4 w-4 text-ink-500" aria-hidden="true" />
//               <span className="flex-1 text-sm text-ink-700">{label}</span>
//               <StatusPill ok={done} label={done ? "Done" : "Pending"} />
//             </li>
//           ))}
//         </ul>
//       </Card>

//       <Card title="Quick actions">
//         <div className="grid gap-3 sm:grid-cols-2">
//           <ActionLink
//             href="/products"
//             icon={ShoppingBag}
//             title="Browse products"
//             text="Find something new to buy"
//           />
//           <ActionLink
//             href="/account/orders"
//             icon={Package}
//             title="My orders"
//             text="Track and review purchases"
//           />
//           <ActionLink
//             href="/account/security"
//             icon={KeyRound}
//             title="Security"
//             text="Password and sign-in details"
//           />
//           <ActionLink
//             href="/account/seller"
//             icon={Store}
//             title="Sell on Sukilo"
//             text="Open your own shop"
//           />
//         </div>
//       </Card>
//     </div>
//   );
// }

// function ActionLink({ href, icon: Icon, title, text }) {
//   return (
//     <Link
//       href={href}
//       className="flex items-center gap-3 rounded-xl border border-ink-100 p-4 transition-colors hover:border-brand-200 hover:bg-brand-50"
//     >
//       <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
//         <Icon className="h-5 w-5" aria-hidden="true" />
//       </div>
//       <div className="min-w-0 flex-1">
//         <p className="text-sm font-medium text-ink-800">{title}</p>
//         <p className="text-xs text-ink-500">{text}</p>
//       </div>
//       <ChevronRight className="h-4 w-4 text-ink-300" aria-hidden="true" />
//     </Link>
//   );
// }

"use client";

import Link from "next/link";
import {
  Mail,
  KeyRound,
  ShoppingBag,
  Package,
  Store,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/account/format";
import Card from "../Card";
import StatTile from "../StatTile";
import StatusPill from "../StatusPill";
import PhoneStepRow from "./PhoneStepRow";

export default function OverviewTab() {
  const { user, roles, isVendor } = useAuth();
  if (!user) return null;

  const initial = (user.email_masked || "U").charAt(0).toUpperCase();
  const steps = [
    { label: "Verify your email", done: !!user.email_verified, icon: Mail },
    { label: "Verify your phone", done: !!user.phone_verified },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const percent = Math.round((doneCount / steps.length) * 100);

  return (
    <div className="grid gap-6">
      <div className="flex items-center gap-4 rounded-2xl bg-brand-600 p-6 text-white">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white/20 text-2xl font-bold">
          {initial}
        </div>
        <div className="min-w-0">
          <p className="text-sm text-white/80">Welcome back</p>
          <p className="truncate text-xl font-semibold">
            {user.email_masked || "Your account"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile label="Member since" value={formatDate(user.created_at)} />
        <StatTile
          label="Last login"
          value={formatDate(user.last_login_at, true)}
        />
        <StatTile label="Roles" value={roles.length || "—"} />
      </div>

      <Card title="Account setup">
        <div className="mb-4 flex items-center justify-between text-sm">
          <span className="text-ink-600">
            {doneCount} of {steps.length} steps complete
          </span>
          <span className="font-semibold text-ink-800">{percent}%</span>
        </div>
        <div
          className="mb-5 h-2 overflow-hidden rounded-full bg-ink-100"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Account setup progress"
        >
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
        <ul className="grid gap-2">
          <li className="flex items-center gap-3 rounded-xl bg-ink-50 px-4 py-3">
            <Mail className="h-4 w-4 text-ink-500" aria-hidden="true" />
            <span className="flex-1 text-sm text-ink-700">
              Verify your email
            </span>
            <StatusPill
              ok={steps[0].done}
              label={steps[0].done ? "Done" : "Pending"}
            />
          </li>
          <PhoneStepRow />
        </ul>
      </Card>

      <Card title="Quick actions">
        <div className="grid gap-3 sm:grid-cols-2">
          <ActionLink
            href="/products"
            icon={ShoppingBag}
            title="Browse products"
            text="Find something new to buy"
          />
          <ActionLink
            href="/account/orders"
            icon={Package}
            title="My orders"
            text="Track and review purchases"
          />
          <ActionLink
            href="/account/security"
            icon={KeyRound}
            title="Security"
            text="Password and sign-in details"
          />
          <ActionLink
            href={isVendor ? "/vendor" : "/account/seller"}
            icon={Store}
            title={isVendor ? "Vendor Panel" : "Sell on Sukilo"}
            text={
              isVendor
                ? "Manage your store, payouts and warehouses"
                : "Open your own shop"
            }
          />
        </div>
      </Card>
    </div>
  );
}

function ActionLink({ href, icon: Icon, title, text }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl border border-ink-100 p-4 transition-colors hover:border-brand-200 hover:bg-brand-50"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink-800">{title}</p>
        <p className="text-xs text-ink-500">{text}</p>
      </div>
      <ChevronRight className="h-4 w-4 text-ink-300" aria-hidden="true" />
    </Link>
  );
}
