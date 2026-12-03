import type { Metadata } from "next";
import SiteHeader from "../components/site-header";
import PageTransition from "../components/page-transition";
import PropertyListing from "../components/property-listing";
import GradualBlur from "../components/gradual-blur";
import { propertyCatalog } from "../data/property-catalog";
import Footer from "../sections/footer";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Empreendimentos | HOFIN",
  description: "Encontre o espaço que combina com você. Explore os empreendimentos HOFIN e filtre por cidade, tipo de imóvel e quantidade de quartos.",
};

export default function DevelopmentsPage() {
  return (
    <PageTransition>
      <SiteHeader />
      <main id="inicio" className={styles.page}>
        <a className={styles.skipLink} href="#catalogo">Ir para a busca de imóveis</a>
        <PropertyListing properties={propertyCatalog} />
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
