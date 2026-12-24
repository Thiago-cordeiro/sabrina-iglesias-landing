import type { ReactNode } from "react";
import Link from "next/link";
import { logout } from "@/modules/auth/auth.actions";
import ToastProvider from "@/components/ui/toast-provider";
import styles from "@/styles/admin.module.css";

export default function PropertiesLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.dashboard}>
      <header className={styles.adminHeader}>
        <div className={styles.brandGroup}>
          <Link href="/admin/imoveis" className={styles.logo}>HOFIN</Link>
          <span className={styles.headerDivider} />
          <span className={styles.adminLabel}>Administração</span>
        </div>
        <nav aria-label="Navegação administrativa">
          <Link href="/" className={styles.siteLink}>Ver site <span aria-hidden="true">↗</span></Link>
          <form action={logout}>
            <button type="submit" className={styles.exitLink}>Sair do painel <span aria-hidden="true">→</span></button>
          </form>
        </nav>
      </header>
      <main className={styles.dashboardMain}>
        <ToastProvider>{children}</ToastProvider>
        <footer className={styles.adminFooter}><span>HOFIN · Painel administrativo</span></footer>
      </main>
    </div>
  );
}
