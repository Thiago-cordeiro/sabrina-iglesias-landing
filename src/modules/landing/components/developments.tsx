import Link from "next/link";
import { io } from "next/cache";
import { Suspense } from "react";
import AnimatedContent from "@/components/ui/animated-content";
import { listPublicProperties } from "@/modules/properties/property.service";
import DevelopmentsGallery from "./developments-gallery";
import styles from "./developments.module.css";

const tileHeights = [900, 750, 600, 930, 780, 630];

async function PublishedDevelopmentsGallery() {
  await io();
  const properties = await listPublicProperties().catch(() => null);
  if (properties === null) {
    return <p className={styles.galleryState}>Não foi possível carregar os empreendimentos no momento.</p>;
  }

  const items = properties
    .filter((property) => property.photos.length > 0)
    .slice(0, tileHeights.length)
    .map((property, index) => ({
      id: property.id,
      img: property.photos[0].src,
      width: 600,
      height: tileHeights[index] ?? 600,
      title: property.name,
      description: `${property.city} · ${property.bedrooms} quartos · ${property.area} m²`,
      alt: property.photos[0].alt,
    }));

  return items.length
    ? <DevelopmentsGallery items={items} />
    : <p className={styles.galleryState}>Em breve, novos imóveis para conhecer.</p>;
}

export default function Developments() {
  return (
    <section
      id="empreendimentos"
      className={styles.section}
      aria-labelledby="developments-heading"
    >
      <AnimatedContent as="h2" id="developments-heading" className={styles.heading} distance={36} duration={0.8}>
        Lugares especiais.<br />Novas possibilidades.
      </AnimatedContent>
      <Suspense fallback={<p className={styles.galleryState} role="status">Carregando empreendimentos…</p>}>
        <PublishedDevelopmentsGallery />
      </Suspense>
      <AnimatedContent className={styles.footer} distance={20} duration={0.7}>
        <Link href="/empreendimentos" className="button">Ver mais</Link>
      </AnimatedContent>
    </section>
  );
}
