import { redirect } from "next/navigation";
import AdminPanel from "@/components/AdminPanel";
import { getServerNow, getSession } from "@/lib/auth";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/");
  return <AdminPanel serverNow={await getServerNow()} />;
}
