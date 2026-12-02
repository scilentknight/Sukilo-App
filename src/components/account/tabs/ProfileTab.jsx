"use client";

import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/account/format";
import Card from "../Card";
import InfoField from "../InfoField";
import StatusPill from "../StatusPill";

export default function ProfileTab() {
  const { user, roles } = useAuth();
  if (!user) return null;

  return (
    <div className="grid gap-6">
      <Card title="Personal information">
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <InfoField label="Email" value={user.email_masked} />
          <InfoField label="Phone" value={user.phone_masked || "N/A"} />
          <InfoField
            label="Email verified"
            value={
              <StatusPill
                ok={!!user.email_verified}
                label={user.email_verified ? "Verified" : "Not verified"}
              />
            }
          />
          <InfoField
            label="Phone verified"
            value={
              <StatusPill
                ok={!!user.phone_verified}
                label={user.phone_verified ? "Verified" : "Not verified"}
              />
            }
          />
          <InfoField label="Member since" value={formatDate(user.created_at)} />
          <InfoField label="Account status" value={user.status} />
        </dl>
      </Card>

      {roles.length > 0 && (
        <Card title="Roles & permissions">
          <div className="flex flex-wrap gap-2">
            {roles.map((role) => (
              <span
                key={role}
                className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700"
              >
                {role}
              </span>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
