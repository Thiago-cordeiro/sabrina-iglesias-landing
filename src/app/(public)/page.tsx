import Footer from "@/components/layout/footer";
import PageTransition from "@/components/layout/page-transition";
import About from "@/modules/landing/components/about";
import Authority from "@/modules/landing/components/authority";
import CompanyServices from "@/modules/landing/components/company-services";
import Developments from "@/modules/landing/components/developments";
import Hero from "@/modules/landing/components/hero";
import Reviews from "@/modules/landing/components/reviews";
import styles from "./page.module.css";

export default function Home() {
  return (
    <PageTransition>
      <main className={styles.landing}>
        <Hero />
        <About />
        <CompanyServices />
        <Developments />
        <Authority />
        <Reviews />
      </main>
      <Footer fullWidth />
    </PageTransition>
  );
}
