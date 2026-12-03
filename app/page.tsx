import Hero from "./sections/hero";
import About from "./sections/about";
import Developments from "./sections/developments";
import Authority from "./sections/authority";
import Footer from "./sections/footer";
import Reviews from "./sections/reviews";
import PageTransition from "./components/page-transition";

export default function Home() {
  return (
    <PageTransition>
      <main>
        <Hero />
        <About />
        <Developments />
        <Authority />
        <Reviews />
      </main>
      <Footer />
    </PageTransition>
  );
}
