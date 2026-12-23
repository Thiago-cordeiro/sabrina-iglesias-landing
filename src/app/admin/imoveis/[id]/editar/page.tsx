import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/modules/auth/auth.service";
import PropertyEditor from "@/modules/properties/components/property-editor";
import { getProperty, listPropertyTypes } from "@/modules/properties/property.service";
import { listPropertyImages } from "@/modules/properties/property-image.service";
import styles from "@/styles/admin.module.css";

export const metadata: Metadata = { title: "Editar empreendimento" };

export default async function EditPropertyPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const { id } = await params;
  const data = await Promise.all([getProperty(id), listPropertyTypes().catch(() => null)]).catch(() => null);
  if (!data) {
    return (
      <>
        <h1>Editar empreendimento</h1>
        <p role="alert" className={styles.error}>Não foi possível carregar o imóvel. Tente novamente em instantes.</p>
        <Link href="/admin/imoveis" className={styles.secondaryButton}>Voltar aos empreendimentos</Link>
      </>
    );
  }
  const [property, types] = data;
  if (!property) notFound();

  const [images, query] = await Promise.all([listPropertyImages(id).catch(() => null), searchParams]);
  return <PropertyEditor key={property.id} types={types} property={property} images={images} created={query.salvo === "criado"} />;
}
