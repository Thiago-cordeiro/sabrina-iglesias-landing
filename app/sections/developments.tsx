import AccordionGallery from "../components/accordion-gallery";
import Link from "next/link";
import { developments } from "../data/developments";
import styles from "./developments.module.css";

export default function Developments() {
  return (
    <section
      id="empreendimentos"
      className={styles.section}
      aria-labelledby="developments-heading"
    >
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>Empreendimentos em destaque</p>
          <h2 id="developments-heading">
            Lugares especiais.<br />Novas possibilidades.
          </h2>
        </div>
        <Link href="/empreendimentos" className="button">Ver todos os empreendimentos</Link>
      </div>
      <AccordionGallery items={developments} defaultIndex={0} />
      <div className={styles.footer}>
        <p>Selecione um empreendimento para explorar.</p>
        <p>Projetos e imagens ilustrativos.</p>
      </div>
    </section>
  );
}
