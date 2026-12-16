import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/modules/auth/auth.actions";
import { requireAdmin } from "@/modules/auth/auth.service";
import PropertyForm from "@/modules/properties/components/property-form";
import styles from "@/styles/admin.module.css";

export const metadata: Metadata = { title: "Cadastrar imóvel" };

export default async function AdminPropertiesPage() {
  await requireAdmin();
  return (
    <div className={styles.dashboard}>
      <header className={styles.adminHeader}>
        <div className={styles.brandGroup}><Link href="/admin/imoveis" className={styles.logo}>HOFIN</Link><span className={styles.headerDivider} /><span className={styles.adminLabel}>Administração</span></div>
        <nav aria-label="Navegação administrativa"><Link href="/" className={styles.siteLink}>Ver site <span aria-hidden="true">↗</span></Link><form action={logout}><button type="submit" className={styles.exitLink}>Sair do painel <span aria-hidden="true">→</span></button></form></nav>
      </header>
      <main className={styles.dashboardMain}>
        <div className={styles.breadcrumb}><span>Imóveis</span><span aria-hidden="true">/</span><span>Novo imóvel</span></div>
        <div className={styles.pageHeading}><div><span className={styles.sectionLabel}>SEU PORTFÓLIO</span><h1>Um novo endereço.</h1><p>Cadastre os detalhes e escolha as imagens do imóvel.</p></div><span className={styles.draftBadge}><span />Novo cadastro</span></div>
        <div className={styles.demoBanner}><span className={styles.infoIcon} aria-hidden="true">i</span><p><strong>Modo de demonstração.</strong> Os dados e as imagens ficam apenas nesta tela e não são publicados.</p></div>
        <PropertyForm />
        <footer className={styles.adminFooter}><span>HOFIN · Painel administrativo</span><span>Feito para novos capítulos.</span></footer>
      </main>
    </div>
  );
}
