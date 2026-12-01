"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Mail, Phone, ChevronRight, LogOut } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/account/format";
import Card from "../Card";
import InfoField from "../InfoField";
import StatusPill from "../StatusPill";

export default function SecurityTab() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  if (!user) return null;

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  return (
    <div className="grid gap-6">
      <Card title="Sign-in & recovery">
        <ul className="divide-y divide-ink-100">
          <SecurityRow
            icon={KeyRound}
            title="Password"
            text="Reset your password by email code if you've forgotten it."
            action={
              <Link
                href="/auth/forgot-password"
                className="inline-flex items-center gap-1 rounded-lg border border-ink-200 px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-50"
              >
                Change
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
          <SecurityRow
            icon={Mail}
            title="Email"
            text={user.email_masked || "—"}
            action={
              <StatusPill
                ok={!!user.email_verified}
                label={user.email_verified ? "Verified" : "Not verified"}
              />
            }
          />
          <SecurityRow
            icon={Phone}
            title="Phone"
            text={user.phone_masked || "No phone added"}
            action={
              <StatusPill
                ok={!!user.phone_verified}
                label={user.phone_verified ? "Verified" : "Not verified"}
              />
            }
          />
        </ul>
      </Card>

      <Card title="Recent activity">
        <InfoField
          label="Last login"
          value={formatDate(user.last_login_at, true)}
        />
        <button
          type="button"
          onClick={handleSignOut}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-100"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out of this device
        </button>
      </Card>
    </div>
  );
}

function SecurityRow({ icon: Icon, title, text, action }) {
  return (
    <li className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ink-50 text-ink-600">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink-800">{title}</p>
        <p className="truncate text-xs text-ink-500">{text}</p>
      </div>
      {action}
    </li>
  );
}
