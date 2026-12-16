import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/modules/auth/auth.service";
import LoginForm from "@/modules/auth/components/login-form";
import styles from "@/styles/admin.module.css";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect("/admin/imoveis");
  return (
    <main className={styles.loginPage}>
      <section className={styles.loginVisual} aria-label="HOFIN">
        <Image src="/images/luxury-villa.webp" alt="" fill sizes="(max-width: 760px) 100vw, 50vw" className={styles.loginImage} priority />
        <Link href="/" className={styles.visualLogo} aria-label="HOFIN — início">HOFIN</Link>
        <div className={styles.visualCopy}>
          <span className={styles.eyebrow}>CADA ENDEREÇO, UMA NOVA HISTÓRIA.</span>
          <h2>O próximo capítulo<br />começa aqui.</h2>
          <p>Um espaço para cuidar dos imóveis que vão se tornar novos lares.</p>
        </div>
        <span className={styles.visualFooter}>HOFIN · Administração</span>
      </section>
      <section className={styles.loginContent} aria-labelledby="login-title">
        <Link href="/" className={styles.backLink}>← Voltar ao site</Link>
        <div className={styles.loginCard}>
          <span className={styles.sectionLabel}>ÁREA ADMINISTRATIVA</span>
          <h1 id="login-title">Bem-vindo de volta.</h1>
          <p className={styles.intro}>Acesse seu painel para gerenciar os imóveis e suas imagens.</p>
          <LoginForm />
        </div>
        <p className={styles.loginFooter}>Seu portfólio. Novas possibilidades.</p>
      </section>
    </main>
  );
}
