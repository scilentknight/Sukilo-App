"use client";

import { Store } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import Card from "../Card";
import EmptyState from "../EmptyState";

export default function SellerTab() {
  const { isVendor } = useAuth();

  if (isVendor) {
    return (
      <Card>
        <EmptyState
          icon={Store}
          title="Vendor Panel"
          text="Your seller account is active. Open your Vendor Panel to manage your store, payouts, and warehouses."
          action={{ href: "/vendor", label: "Open Vendor Panel" }}
        />
      </Card>
    );
  }

  return (
    <Card>
      <EmptyState
        icon={Store}
        title="Become a seller"
        text="Open your shop on Sukilo, list products, and reach more customers."
        action={{ href: "/vendor/apply", label: "Apply to sell" }}
      />
    </Card>
  );
}
