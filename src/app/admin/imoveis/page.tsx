import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/modules/auth/auth.service";
import PropertyAdminListing from "@/modules/properties/components/property-admin-listing";
import PropertyFiltersDialog from "@/modules/properties/components/property-filters-dialog";
import { listProperties, listPropertyTypes, parsePropertyFilters } from "@/modules/properties/property.service";
import styles from "@/styles/admin.module.css";
import listingStyles from "@/modules/properties/components/property-admin-listing.module.css";

export const metadata: Metadata = { title: "Empreendimentos" };

export default async function AdminPropertiesPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const filters = parsePropertyFilters(params);
  const data = await Promise.all([listProperties(filters), listPropertyTypes()]).catch(() => null);

  return (
    <>
      <div className={styles.breadcrumb}><span>Administração</span><span aria-hidden="true">/</span><span>Empreendimentos</span></div>
      <div className={`${styles.pageHeading} ${listingStyles.heading}`}>
        <div>
          <h1>Empreendimentos</h1>
          <p>Gerencie os imóveis cadastrados no seu portfólio.</p>
        </div>
        <div className={listingStyles.headingActions}>
          <PropertyFiltersDialog filters={filters} types={data?.[1] ?? []} />
          <Link href="/admin/imoveis/novo" className={styles.primaryButton}>
            <span aria-hidden="true">+</span> Novo empreendimento
          </Link>
        </div>
      </div>
      {params.salvo === "criado" && <p role="status" className={styles.success}>Empreendimento cadastrado com sucesso!</p>}
      {params.salvo === "editado" && <p role="status" className={styles.success}>Empreendimento atualizado com sucesso!</p>}
      {data ? (
        <PropertyAdminListing properties={data[0]} filters={filters} />
      ) : (
        <div className={listingStyles.empty}>
          <h2>Não foi possível carregar os empreendimentos.</h2>
          <p>Tente novamente em instantes.</p>
          <Link href="/admin/imoveis" className={styles.secondaryButton}>Tentar novamente</Link>
        </div>
      )}
    </>
  );
}
