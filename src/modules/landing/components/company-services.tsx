import Link from "next/link";
import ScrollStack, { ScrollStackItem } from "@/components/ui/scroll-stack";
import styles from "./company-services.module.css";

const services = [
  {
    title: ["Compra", "orientada"],
    description:
      "Ouvimos o que você procura e ajudamos a comparar imóveis de acordo com sua rotina, seu orçamento e seus planos.",
    action: { href: "/empreendimentos", label: "Conheça os imóveis" },
  },
  {
    title: ["Venda", "planejada"],
    description:
      "Ajudamos a destacar os pontos fortes do seu imóvel e a reunir no anúncio as informações que os compradores precisam para marcar uma visita.",
    action: { href: "#contato", label: "Fale sobre a venda" },
  },
  {
    title: ["Negociação", "transparente"],
    description:
      "Explicamos os valores, os prazos e as condições de cada proposta para que você possa decidir com clareza.",
  },
  {
    title: ["Apoio até a", "assinatura"],
    description:
      "Orientamos você sobre a documentação e acompanhamos os próximos passos, da proposta à assinatura.",
  },
];

export default function CompanyServices() {
  return (
    <section
      id="como-trabalhamos"
      className={styles.section}
      aria-labelledby="company-services-heading"
    >
      <div className={styles.content}>
        <ScrollStack
          className={styles.stack}
          useWindowScroll
          smoothScroll={false}
          itemDistance={64}
          itemStackDistance={18}
          stackPosition="10%"
          itemScale={0.035}
          baseScale={0.86}
          dimAmount={0}
          holdDistance={120}
        >
          <ScrollStackItem itemClassName={`${styles.card} ${styles.dark} ${styles.introduction}`}>
            <h2 id="company-services-heading" className={styles.eyebrow}>Como trabalhamos</h2>
            <p className={styles.statement}>
              Da primeira conversa à assinatura, ajudamos você a{" "}
              <em>comprar ou vender</em> seu imóvel com confiança.
            </p>
          </ScrollStackItem>

          {services.map(({ title: [firstLine, secondLine], description, action }, index) => (
            <ScrollStackItem
              key={firstLine}
              itemClassName={`${styles.card} ${styles.service} ${index % 2 === 0 ? styles.light : styles.dark}`}
            >
              <h3 className={styles.serviceTitle}>
                <span>{firstLine}</span> <span>{secondLine}</span>
              </h3>
              <div className={styles.details}>
                <p>{description}</p>
                {action && (
                  <Link href={action.href} className={styles.action}>
                    {action.label}
                    <span aria-hidden="true">↗</span>
                  </Link>
                )}
              </div>
            </ScrollStackItem>
          ))}
        </ScrollStack>
      </div>
    </section>
  );
}
