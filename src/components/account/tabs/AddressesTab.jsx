import { MapPin } from "lucide-react";
import Card from "../Card";
import EmptyState from "../EmptyState";

export default function AddressesTab() {
  // TODO: list and edit saved addresses once the addresses API is connected
  return (
    <Card>
      <EmptyState
        icon={MapPin}
        title="No saved addresses"
        text="Save a delivery address to check out faster next time."
      />
    </Card>
  );
}
