import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import styles from "@/styles/admin.module.css";

export const metadata: Metadata = {
  title: { default: "Administração | HOFIN", template: "%s | HOFIN Admin" },
  description: "Área administrativa da HOFIN.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.theme}>
      <Suspense fallback={<p className={styles.loading} role="status">Verificando acesso…</p>}>
        {children}
      </Suspense>
    </div>
  );
}
