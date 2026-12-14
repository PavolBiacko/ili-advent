import { redirect } from "next/navigation";
import AdminPanel from "@/components/AdminPanel.jsx";
import { getServerNow, getSession } from "@/lib/auth.js";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/");
  return <AdminPanel serverNow={await getServerNow()} />;
}
