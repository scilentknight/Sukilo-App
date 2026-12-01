import { Package } from "lucide-react";
import Card from "../Card";
import EmptyState from "../EmptyState";

export default function OrdersTab() {
  // TODO: fetch and list real orders once the orders API is connected
  return (
    <Card>
      <EmptyState
        icon={Package}
        title="No orders yet"
        text="When you place an order, you can track it and see your purchase history here."
        action={{ href: "/products", label: "Start shopping" }}
      />
    </Card>
  );
}
