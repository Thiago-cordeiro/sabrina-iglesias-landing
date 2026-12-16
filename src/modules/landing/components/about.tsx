import ScrollReveal from "@/components/ui/scroll-reveal";
import styles from "./about.module.css";

export default function About() {
  return (
    <section id="about" className={styles.about} aria-labelledby="about-heading">
      <div className={styles.introduction}>
        <h2 id="about-heading" className={styles.eyebrow}>Sobre a HOFIN</h2>
        <ScrollReveal className={styles.statement}>
          {"Um imóvel é mais do que um endereço. É onde a vida acontece. Na HOFIN, conectamos pessoas a espaços que fazem sentido para o seu momento, seus planos e sua história. Com escuta, cuidado e transparência, ajudamos você a encontrar um lugar para chamar de seu."}
        </ScrollReveal>
      </div>
    </section>
  );
}
