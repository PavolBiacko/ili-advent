// Shown at once while the calendar loads. The (calendar) folder keeps it
// from also covering /login and /admin; it isn't part of the address.
import { CalendarSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return <CalendarSkeleton />;
}
