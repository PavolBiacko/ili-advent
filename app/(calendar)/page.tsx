import { redirect } from "next/navigation";
import Calendar from "@/components/Calendar";
import { getServerNow, getSession } from "@/lib/auth";
import { getLockedDays, getOpenedDays } from "@/lib/storage";

export default async function HomePage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const [serverNow, openedDays, lockedDays] = await Promise.all([getServerNow(), getOpenedDays(), getLockedDays()]);
  return (
    <Calendar
      serverNow={serverNow}
      openedDays={openedDays}
      lockedDays={lockedDays}
      isAdmin={session.role === "admin"}
      devMode={process.env.NODE_ENV !== "production"}
    />
  );
}
