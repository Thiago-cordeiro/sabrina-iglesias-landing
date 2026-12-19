import Link from "next/link";
import type { PropertyFilters, PropertySummary } from "../property.types";
import PropertyAdminCard from "./property-admin-card";
import PropertyIcon from "./property-icon";
import adminStyles from "@/styles/admin.module.css";
import styles from "./property-admin-listing.module.css";

export default function PropertyAdminListing({ properties, filters }: {
  properties: PropertySummary[];
  filters: PropertyFilters;
}) {
  const hasFilters = Object.values(filters).some(Boolean);
  const label = properties.length === 1 ? "empreendimento" : "empreendimentos";
  const suffix = hasFilters ? (properties.length === 1 ? "encontrado" : "encontrados") : "no portfólio";

  return (
    <section aria-label="Lista de empreendimentos">
      <div className={styles.resultBar}>
        <p role="status"><strong>{properties.length}</strong> {label} {suffix}</p>
        {hasFilters && <Link href="/admin/imoveis" className={styles.clearLink}>Limpar filtros</Link>}
      </div>
      {properties.length > 0 ? (
        <div className={styles.grid}>
          {properties.map((property) => <PropertyAdminCard key={property.id} property={property} />)}
        </div>
      ) : (
        <div className={styles.empty}>
          <span className={styles.emptyIcon}><PropertyIcon name={hasFilters ? "search" : "building"} /></span>
          <h2>{hasFilters ? "Nenhum empreendimento encontrado" : "Nenhum empreendimento cadastrado"}</h2>
          <p>{hasFilters ? "Altere os filtros para encontrar outros imóveis." : "Cadastre seu primeiro empreendimento para começar a organizar seu portfólio."}</p>
          <Link href={hasFilters ? "/admin/imoveis" : "/admin/imoveis/novo"} className={adminStyles.primaryButton}>
            {hasFilters ? "Limpar filtros" : "Novo empreendimento"}
          </Link>
        </div>
      )}
    </section>
  );
}
