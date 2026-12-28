import Link from "next/link";
import styles from "./page.module.css";

export default function NotFound() {
  return <section className={styles.empty}><h2>Empreendimento não encontrado</h2><p>Este imóvel pode não estar mais disponível.</p><Link className="button" href="/empreendimentos">Ver empreendimentos</Link></section>;
}
