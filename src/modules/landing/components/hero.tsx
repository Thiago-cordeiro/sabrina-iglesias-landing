import Image from "next/image";
import SiteHeader from "@/components/layout/site-header";
import AnimatedContent from "@/components/ui/animated-content";
import styles from "./hero.module.css";

export default function Hero() {
  return (
    <section id="inicio" className={styles.hero} aria-labelledby="hero-heading">
      <Image
        src="/images/luxury-villa.webp"
        alt="Casa contemporânea com amplas janelas de vidro, jardim e piscina."
        fill
        sizes="100vw"
        preload
        className={styles.background}
      />
      <SiteHeader appearance="overlay" />
      <AnimatedContent className={styles.intro} trigger="mount" distance={32} duration={0.9} initialOpacity={0.55} stagger={0.12}>
        <h1 id="hero-heading">
          Seu próximo capítulo<br />começa em casa.
        </h1>
        <p>
          Lugares que inspiram. Espaços para pertencer.{" "}<br className={styles.desktopBreak} />
          Encontre um imóvel que faça sentido para a sua vida.
        </p>
        <a href="#empreendimentos" className="button">Encontre seu lugar</a>
      </AnimatedContent>
    </section>
  );
}
