import Link from "next/link";
import { propertyCatalog } from "@/modules/properties/data/property-catalog";
import DevelopmentsGallery from "./developments-gallery";
import styles from "./developments.module.css";

const tileHeights = [900, 750, 600, 930, 780, 630];
const items = propertyCatalog.slice(0, tileHeights.length).map((property, index) => ({
  id: property.id,
  img: property.image,
  width: 600,
  height: tileHeights[index] ?? 600,
  title: property.name,
  description: `${property.city} · ${property.bedrooms} quartos · ${property.area} m²`,
  alt: property.alt,
}));

export default function Developments() {
  return (
    <section
      id="empreendimentos"
      className={styles.section}
      aria-labelledby="developments-heading"
    >
      <h2 id="developments-heading" className={styles.heading}>
        Lugares especiais.<br />Novas possibilidades.
      </h2>
      <DevelopmentsGallery items={items} />
      <div className={styles.footer}>
        <Link href="/empreendimentos" className="button">Ver mais</Link>
      </div>
    </section>
  );
}
