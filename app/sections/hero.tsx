import Image from "next/image";
import Link from "next/link";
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
      <header className={styles.header}>
        <a href="#inicio" className={styles.logo} aria-label="HOFIN — início">
          HOFIN<span aria-hidden="true">*</span>
        </a>
        <nav className={styles.navigation} aria-label="Navegação principal">
          <a href="#inicio">Início</a>
          <a href="#about">Sobre nós</a>
          <Link href="/empreendimentos">Empreendimentos</Link>
        </nav>
        <a href="#about" className={styles.headerLink}>Conheça a HOFIN</a>
      </header>
      <div className={styles.intro}>
        <h1 id="hero-heading">
          Seu próximo capítulo<br />começa em casa.
        </h1>
        <p>
          Lugares que inspiram. Espaços para pertencer.{" "}<br className={styles.desktopBreak} />
          Encontre um imóvel que faça sentido para a sua vida.
        </p>
        <a href="#empreendimentos" className="button">Encontre seu lugar</a>
      </div>
    </section>
  );
}
