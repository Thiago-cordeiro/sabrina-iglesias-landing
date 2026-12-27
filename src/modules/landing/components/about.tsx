import ScrollReveal from "@/components/ui/scroll-reveal";
import AnimatedContent from "@/components/ui/animated-content";
import styles from "./about.module.css";

export default function About() {
  return (
    <section id="about" className={styles.about} aria-labelledby="about-heading">
      <div className={styles.introduction}>
        <AnimatedContent as="h2" id="about-heading" className={styles.eyebrow} distance={28} duration={0.75}>Sobre a HOFIN</AnimatedContent>
        <ScrollReveal className={styles.statement}>
          {"Um imóvel é mais do que um endereço. É onde a vida acontece. Na HOFIN, conectamos pessoas a espaços que fazem sentido para o seu momento, seus planos e sua história. Com escuta, cuidado e transparência, ajudamos você a encontrar um lugar para chamar de seu."}
        </ScrollReveal>
      </div>
    </section>
  );
}
