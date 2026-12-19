import type { Metadata } from "next";
import { requireAdmin } from "@/modules/auth/auth.service";
import PropertyEditor from "@/modules/properties/components/property-editor";
import { listPropertyTypes } from "@/modules/properties/property.service";

export const metadata: Metadata = { title: "Novo empreendimento" };

export default async function NewPropertyPage() {
  await requireAdmin();
  const types = await listPropertyTypes().catch(() => null);
  return <PropertyEditor types={types} />;
}
