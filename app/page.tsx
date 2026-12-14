import { redirect } from "next/navigation";
import Calendar from "@/components/Calendar";
import { getServerNow, getSession } from "@/lib/auth";
import { getLockedDays, getOpenedDays } from "@/lib/storage";

export default async function HomePage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <Calendar
      serverNow={await getServerNow()}
      openedDays={await getOpenedDays()}
      lockedDays={await getLockedDays()}
      isAdmin={session.role === "admin"}
      devMode={process.env.NODE_ENV !== "production"}
    />
  );
}
