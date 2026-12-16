import { redirect } from "next/navigation";
import { requireAdmin } from "@/modules/auth/auth.service";

export default async function AdminPage() {
  await requireAdmin();
  redirect("/admin/imoveis");
}
