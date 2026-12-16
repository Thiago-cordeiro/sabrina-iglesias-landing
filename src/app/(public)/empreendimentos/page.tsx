import type { Metadata } from "next";
import Footer from "@/components/layout/footer";
import PageTransition from "@/components/layout/page-transition";
import SiteHeader from "@/components/layout/site-header";
import GradualBlur from "@/components/ui/gradual-blur";
import PropertyListing from "@/modules/properties/components/property-listing";
import { propertyCatalog } from "@/modules/properties/data/property-catalog";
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
