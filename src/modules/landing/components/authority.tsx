import Image from "next/image";
import AnimatedContent from "@/components/ui/animated-content";
import CountUp from "@/components/ui/count-up";
import { whatsappContacts } from "@/config/site";
import { companyStats } from "../data/company-stats";
import styles from "./authority.module.css";

export default function Authority() {
  return (
    <section className={styles.section} aria-labelledby="authority-heading">
      <AnimatedContent className={styles.content} distance={32} duration={0.8} stagger={0.09}>
        <h2 id="authority-heading" className={styles.heading}>
          Conectamos pessoas.<br />Realizamos conquistas.
        </h2>
        <dl className={styles.stats}>
          {companyStats.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <dt className={styles.label}>{stat.label}</dt>
              <dd className={styles.value}>
                <CountUp
                  from={0}
                  to={stat.value}
                  suffix={stat.suffix}
                  trigger="view"
                  duration={2}
                  delay={0.15}
                />
              </dd>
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
      </AnimatedContent>
      <AnimatedContent className={styles.imagePanel} distance={0} duration={0.9} initialOpacity={0.35}>
        <Image
          src="/images/about-interior.webp"
          alt="Sala de estar contemporânea com ambientes integrados e vista para o mar."
          fill
          sizes="(max-width: 800px) 100vw, (max-width: 1640px) 40vw, 643px"
          className={styles.image}
        />
      </AnimatedContent>
    </section>
  );
}
