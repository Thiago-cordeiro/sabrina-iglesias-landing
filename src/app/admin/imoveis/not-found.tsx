import Link from "next/link";
import styles from "@/styles/admin.module.css";
import listingStyles from "@/modules/properties/components/property-admin-listing.module.css";

export default function PropertyNotFound() {
  return (
    <div className={listingStyles.empty}>
      <h1>Empreendimento não encontrado</h1>
      <p>O imóvel solicitado não está disponível no painel.</p>
      <Link href="/admin/imoveis" className={styles.primaryButton}>Voltar aos empreendimentos</Link>
    </div>
  );
}
