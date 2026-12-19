import Link from "next/link";
import type { PropertySummary } from "../property.types";
import PropertyIcon from "./property-icon";
import styles from "./property-admin-listing.module.css";

const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const numberFormatter = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 6 });

export default function PropertyAdminCard({ property }: { property: PropertySummary }) {
  return (
    <article className={styles.card}>
      <div className={styles.cardTop}>
        <span className={styles.cardType}><PropertyIcon name="building" />{property.tipo_nome}</span>
        <span className={`${styles.status} ${property.ativo ? styles.active : styles.inactive}`}>{property.ativo ? "Ativo" : "Inativo"}</span>
      </div>
      <div className={styles.cardBody}>
        <h2>{property.nome}</h2>
        <p className={styles.location}><PropertyIcon name="location" />{property.bairro}, {property.cidade}</p>
        <p className={styles.price}>{currencyFormatter.format(property.valor_centavos / 100)}</p>
        <ul className={styles.facts} aria-label="Características do imóvel">
          <li><PropertyIcon name="area" />{numberFormatter.format(property.metros_quadrados)} m²</li>
          <li><PropertyIcon name="bed" />{property.quartos} quartos</li>
          <li><PropertyIcon name="car" />{property.vagas_garagem} vagas</li>
          <li><PropertyIcon name="bath" />{property.banheiros} banheiros</li>
        </ul>
      </div>
      <div className={styles.cardFooter}>
        <Link href={`/admin/imoveis/${property.id}/editar`} className={styles.editButton} aria-label={`Editar empreendimento ${property.nome}`}>
          <PropertyIcon name="edit" /> Editar empreendimento <PropertyIcon name="arrow-up-right" />
        </Link>
      </div>
    </article>
  );
}
