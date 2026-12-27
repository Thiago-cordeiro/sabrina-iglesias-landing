import Image from "next/image";
import AnimatedContent from "@/components/ui/animated-content";
import { socialLinks, whatsappContacts } from "@/config/site";
import styles from "./footer.module.css";

function Icon({ name }: { name: "instagram" | "facebook" | "linkedin" | "whatsapp" | "search" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === "instagram" && <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" /></>}
      {name === "facebook" && <path d="M14.5 21v-8h3l.5-4h-3.5V7c0-1.2.4-2 2-2H18V1.5c-.6-.1-1.6-.2-2.7-.2-3.1 0-5.3 1.9-5.3 5.4V9H7v4h3v8" />}
      {name === "linkedin" && <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7.5 10v7M11 17v-7m0 3a3 3 0 0 1 6 0v4" /><circle cx="7.5" cy="7" r=".8" fill="currentColor" stroke="none" /></>}
      {name === "whatsapp" && <><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.3-4.8A8.5 8.5 0 1 1 20.5 11.7Z" /><path d="m8.4 7.4 1.5 2.5-1 1.2a10 10 0 0 0 4 4l1.2-1 2.5 1.5c-.4 1.4-1.3 1.9-2.5 1.5-4-1.3-6.6-3.9-7.9-7.9-.4-1.2.1-2.1 1.5-2.5Z" /></>}
      {name === "search" && <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4.5 4.5" /></>}
    </svg>
  );
}

export default function Footer({ searchHref = "#empreendimentos", fullWidth = false }: { searchHref?: string; fullWidth?: boolean }) {
  return (
    <footer id="contato" className={`${styles.footer}${fullWidth ? ` ${styles.fullWidth}` : ""}`} aria-labelledby="footer-heading">
      <Image src="/images/about-pool.webp" alt="" fill sizes={fullWidth ? "calc(100vw - 32px)" : "(max-width: 640px) 100vw, (max-width: 1640px) 96vw, 1608px"} className={styles.background} />
      <AnimatedContent className={styles.panel} distance={24} duration={0.8} stagger={0.09} threshold={0.04}>
        <div className={styles.intro}>
          <a href="#inicio" className={styles.logo} aria-label="HOFIN — início">HOFIN<span aria-hidden="true">*</span></a>
          <h2 id="footer-heading">Vamos encontrar<br />seu novo lugar?</h2>
          <p>Um novo endereço. O começo de uma nova história.</p>
          <a href={searchHref} className={styles.searchButton}><Icon name="search" />Pesquisar empreendimentos</a>
        </div>
        <div className={styles.contacts}>
          <h3>Converse com a gente</h3>
          <p className={styles.description}>Seu próximo passo começa com uma conversa.</p>
          <div className={styles.phoneList}>
            {whatsappContacts.map((contact) => (
              <a key={contact.number} className={styles.phone} href={`https://wa.me/${contact.number}`} target="_blank" rel="noopener noreferrer" aria-label={`${contact.label} pelo WhatsApp: ${contact.phone} (número ilustrativo)`}>
                <span className={styles.phoneIcon}><Icon name="whatsapp" /></span>
                <span><span className={styles.phoneLabel}>{contact.label}</span><span className={styles.phoneNumber}>{contact.phone}</span></span>
              </a>
            ))}
          </div>
        </div>
        <div className={styles.socials}>
          <h3>Acompanhe de perto</h3>
          <nav className={styles.socialList} aria-label="Redes sociais">
            {socialLinks.map((social) => (
              <a key={social.icon} href={social.href} target="_blank" rel="noopener noreferrer"><Icon name={social.icon} />{social.label}</a>
            ))}
          </nav>
        </div>
        <div className={styles.bottom}>
          <p>HOFIN. Espaços para viver novas histórias.</p>
          <span>Contatos e redes sociais ilustrativos.</span>
          <a href="#inicio">Voltar ao início</a>
        </div>
      </AnimatedContent>
    </footer>
  );
}
