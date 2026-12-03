import Image from "next/image";
import { whatsappContacts } from "../data/contact";
import { companyStats } from "../data/company-stats";
import styles from "./authority.module.css";

export default function Authority() {
  return (
    <section className={styles.section} aria-labelledby="authority-heading">
      <div className={styles.content}>
        <p className={styles.eyebrow}>A confiança se constrói com histórias.</p>
        <h2 id="authority-heading" className={styles.heading}>
          Conectamos pessoas.<br />Realizamos conquistas.
        </h2>
        <dl className={styles.stats}>
          {companyStats.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <dt className={styles.label}>{stat.label}</dt>
              <dd className={styles.value}>{stat.value}</dd>
            </div>
          ))}
        </dl>
        <a
          href={`https://wa.me/${whatsappContacts[0].number}?text=${encodeURIComponent("Olá! Quero anunciar meu imóvel com a HOFIN.")}`}
          className={styles.advertiseButton}
          target="_blank"
          rel="noopener noreferrer"
        >
          Anuncie com a gente
        </a>
        <p className={styles.note}>Números ilustrativos para apresentação.</p>
      </div>
      <div className={styles.imagePanel}>
        <Image
          src="/images/about-interior.webp"
          alt="Sala de estar contemporânea com ambientes integrados e vista para o mar."
          fill
          sizes="(max-width: 800px) 100vw, (max-width: 1640px) 40vw, 643px"
          className={styles.image}
        />
      </div>
    </section>
  );
}
