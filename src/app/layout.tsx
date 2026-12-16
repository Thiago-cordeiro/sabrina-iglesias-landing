import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HOFIN | Seu próximo capítulo começa em casa",
  description:
    "Mais do que um imóvel, um lugar para chamar de seu. Conheça a HOFIN e encontre inspiração para o seu próximo endereço.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={geistSans.variable}>
      <body>{children}</body>
    </html>
  );
}
