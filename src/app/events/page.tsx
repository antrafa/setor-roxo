import { EventsCatalog } from "@/components/events/events-catalog";
import { getAllMajorEvents } from "@/lib/catalog";

export default function EventsPage() {
  const entries = getAllMajorEvents();
  return <EventsCatalog entries={entries} />;
}
