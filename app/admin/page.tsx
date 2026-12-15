import { redirect } from "next/navigation";
import { requireAdmin } from "../src/lib/auth/session";

export default async function AdminPage() {
  await requireAdmin();
  redirect("/admin/imoveis");
}
