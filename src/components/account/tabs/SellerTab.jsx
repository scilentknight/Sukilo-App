import { Store } from "lucide-react";
import Card from "../Card";
import EmptyState from "../EmptyState";

export default function SellerTab() {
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
