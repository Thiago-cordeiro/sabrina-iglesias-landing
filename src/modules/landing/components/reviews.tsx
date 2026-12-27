"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import AnimatedContent from "@/components/ui/animated-content";
import { reviews } from "../data/reviews";
import styles from "./reviews.module.css";

function Stars({ rating }: { rating: number }) {
  return (
    <span className={styles.stars} role="img" aria-label={`${rating} de 5 estrelas`}>
      {Array.from({ length: 5 }, (_, index) => (
        <svg key={index} width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="m12 2.5 2.9 5.88 6.49.95-4.7 4.58 1.11 6.47L12 17.32l-5.8 3.06 1.1-6.47-4.69-4.58 6.49-.95Z" />
        </svg>
      ))}
    </span>
  );
}

export default function Reviews() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [navigation, setNavigation] = useState({ start: true, end: false, progress: 0 });
  const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateNavigation = () => {
      const maximum = track.scrollWidth - track.clientWidth;
      setNavigation({
        start: track.scrollLeft <= 2,
        end: track.scrollLeft >= maximum - 2,
        progress: maximum > 0 ? Math.min(1, Math.max(0, track.scrollLeft / maximum)) : 1,
      });
    };

    updateNavigation();
    track.addEventListener("scroll", updateNavigation, { passive: true });
    const observer = new ResizeObserver(updateNavigation);
    observer.observe(track);
    return () => {
      track.removeEventListener("scroll", updateNavigation);
      observer.disconnect();
    };
  }, []);

  function move(direction: number) {
    const track = trackRef.current;
    const card = track?.firstElementChild;
    if (!track || !card) return;
    const gap = parseFloat(window.getComputedStyle(track).columnGap) || 0;
    track.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <section id="avaliacoes" className={styles.section} aria-labelledby="reviews-heading">
      <AnimatedContent as="header" className={styles.header} distance={32} duration={0.8} stagger={0.08}>
        <p className={styles.eyebrow}>Histórias de quem encontrou seu lugar</p>
        <h2 id="reviews-heading" className={styles.heading}>
          Novos endereços.<br /><strong>Boas histórias para contar.</strong>
        </h2>
        <div className={styles.summary}>
          <span className={styles.score}>{averageRating.toFixed(1).replace(".", ",")}<span> / 5</span></span>
          <Stars rating={averageRating} />
          <span className={styles.summaryLabel}>Confiança em cada conquista</span>
        </div>
        <p className={styles.note}>Depoimentos e avaliações ilustrativos.</p>
      </AnimatedContent>

      <AnimatedContent className={styles.content} distance={24} duration={0.75} stagger={0.1}>
        <div className={styles.intro}>
          <svg className={styles.quoteIcon} width="64" height="52" viewBox="0 0 64 52" fill="currentColor" aria-hidden="true">
            <path d="M0 28C0 11 8 2 25 0v11C16 12 12 17 12 24h13v28H0V28Zm37 0C37 11 45 2 62 0v11c-9 1-13 6-13 13h13v28H37V28Z" />
          </svg>
          <h3>O que dizem<br />as pessoas que<br />confiaram na HOFIN.</h3>
          <div className={styles.controls}>
            <button type="button" onClick={() => move(-1)} disabled={navigation.start} aria-label="Ver avaliações anteriores" aria-controls="reviews-track">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>
            </button>
            <div className={styles.progress} role="progressbar" aria-label="Progresso das avaliações" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(navigation.progress * 100)}>
              <span style={{ transform: `translateX(${navigation.progress * 200}%)` }} />
            </div>
            <button type="button" onClick={() => move(1)} disabled={navigation.end} aria-label="Ver próximas avaliações" aria-controls="reviews-track">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m10 6 6 6-6 6" /></svg>
            </button>
          </div>
        </div>

        <ul id="reviews-track" ref={trackRef} className={styles.track} tabIndex={0} aria-label="Depoimentos ilustrativos de clientes">
          {reviews.map((review) => (
            <li key={review.name} className={styles.review}>
              <figure className={styles.figure}>
                <div className={styles.bubble}>
                  <blockquote className={styles.testimonial}><p>{review.quote}</p></blockquote>
                  <Stars rating={review.rating} />
                </div>
                <figcaption className={styles.author}>
                  <Image src={review.avatar} alt="" width={48} height={48} sizes="48px" className={styles.avatar} />
                  <span><span className={styles.name}>{review.name}</span><span className={styles.experience}>{review.experience}</span></span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </AnimatedContent>
    </section>
  );
}
