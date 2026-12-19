import Link from "next/link";
import styles from "@/styles/admin.module.css";
import type { AdminProperty, PropertyType } from "../property.types";
import PropertyForm from "./property-form";
import listingStyles from "./property-admin-listing.module.css";

export default function PropertyEditor({ types, property }: {
  types: PropertyType[] | null;
  property?: AdminProperty;
}) {
  return (
    <>
      <div className={styles.breadcrumb}>
        <Link href="/admin/imoveis">Empreendimentos</Link>
        <span aria-hidden="true">/</span>
        <span>{property ? "Editar imóvel" : "Novo imóvel"}</span>
      </div>
      <div className={`${styles.pageHeading} ${listingStyles.heading}`}>
        <div>
          <h1>{property ? "Editar empreendimento" : "Novo empreendimento"}</h1>
          <p>{property ? property.nome : "Cadastre as informações do imóvel no seu portfólio."}</p>
        </div>
        <Link href="/admin/imoveis" className={styles.secondaryButton}>Voltar à listagem</Link>
      </div>
      <div className={styles.demoBanner}>
        <span className={styles.infoIcon} aria-hidden="true">i</span>
        <p>As imagens poderão ser adicionadas em uma próxima etapa.</p>
      </div>
      {!types?.length && <p role="alert" className={styles.error}>{types ? "Cadastre pelo menos um tipo de imóvel para continuar." : "Não foi possível carregar os tipos de imóvel. Recarregue a página."}</p>}
      <PropertyForm types={types ?? []} property={property} />
    </>
  );
}
