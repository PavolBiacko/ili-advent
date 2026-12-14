import { redirect } from "next/navigation";
import Calendar from "@/components/Calendar.jsx";
import { getServerNow, getSession } from "@/lib/auth.js";

export default async function HomePage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <Calendar
      serverNow={await getServerNow()}
      username={session.username}
      isAdmin={session.role === "admin"}
      devMode={process.env.NODE_ENV !== "production"}
    />
  );
}
