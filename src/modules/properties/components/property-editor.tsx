import Link from "next/link";
import styles from "@/styles/admin.module.css";
import type { AdminProperty, PropertyImage, PropertyType } from "../property.types";
import PropertyForm from "./property-form";
import listingStyles from "./property-admin-listing.module.css";

export default function PropertyEditor({ types, property, images, created }: {
  types: PropertyType[] | null;
  property?: AdminProperty;
  images?: PropertyImage[] | null;
  created?: boolean;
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
      {created && <p role="status" className={styles.success}>Empreendimento cadastrado com sucesso! Adicione as imagens na galeria.</p>}
      {!types?.length && <p role="alert" className={styles.error}>{types ? "Cadastre pelo menos um tipo de imóvel para continuar." : "Não foi possível carregar os tipos de imóvel. Recarregue a página."}</p>}
      <PropertyForm types={types ?? []} property={property} initialImages={images} startWithImages={created} />
    </>
  );
}
