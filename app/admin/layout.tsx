import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: { default: "Administração | HOFIN", template: "%s | HOFIN Admin" },
  description: "Área administrativa da HOFIN.",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Suspense fallback={<p role="status">Verificando acesso…</p>}>{children}</Suspense>;
}
