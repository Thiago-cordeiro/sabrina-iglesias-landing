import type { Metadata } from "next";
import Link from "next/link";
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
    <>
      <main id="inicio" className={styles.page}>
        <a className={styles.skipLink} href="#catalogo">Ir para a busca de imóveis</a>
        <header className={styles.header}>
          <Link href="/" className={styles.logo} aria-label="HOFIN — início">HOFIN<span aria-hidden="true">*</span></Link>
          <nav className={styles.navigation} aria-label="Navegação principal">
            <Link href="/">Início</Link>
            <Link href="/#about">Sobre nós</Link>
            <Link href="/empreendimentos" aria-current="page">Empreendimentos</Link>
          </nav>
          <a href="#contato" className={styles.contact}>Fale com a gente</a>
        </header>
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
    </>
  );
}
