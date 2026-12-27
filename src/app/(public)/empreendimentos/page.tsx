import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import Footer from "@/components/layout/footer";
import PageTransition from "@/components/layout/page-transition";
import SiteHeader from "@/components/layout/site-header";
import GradualBlur from "@/components/ui/gradual-blur";
import PropertyListing from "@/modules/properties/components/property-listing";
import { listPublicProperties } from "@/modules/properties/property.service";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Empreendimentos | HOFIN",
  description: "Encontre o espaço que combina com você. Explore os empreendimentos HOFIN e filtre por cidade, tipo de imóvel e quantidade de quartos.",
};

async function PropertyCatalog() {
  await io();
  const properties = await listPublicProperties().catch(() => null);

  if (properties === null) {
    return (
      <section id="catalogo" className={styles.catalogState} role="status">
        <h1>Não foi possível carregar os empreendimentos.</h1>
        <p>Atualize a página ou tente novamente em instantes.</p>
      </section>
    );
  }

  return <PropertyListing properties={properties} />;
}

export default function DevelopmentsPage() {
  return (
    <PageTransition>
      <SiteHeader />
      <main id="inicio" className={styles.page}>
        <a className={styles.skipLink} href="#catalogo">Ir para a busca de imóveis</a>
        <Suspense fallback={<p id="catalogo" className={styles.catalogState} role="status">Carregando empreendimentos…</p>}>
          <PropertyCatalog />
        </Suspense>
      </main>
      <Footer searchHref="#catalogo" />
      <GradualBlur
        target="page"
        position="bottom"
        height="clamp(3rem, 7vh, 6rem)"
        strength={2}
        layers={8}
        curve="bezier"
        tint="rgba(255, 255, 255, 0.72)"
        autoHide
        zIndex={20}
      />
    </PageTransition>
  );
}
