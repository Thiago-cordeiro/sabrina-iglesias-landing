"use client";

import { useEffect, useRef } from "react";
import styles from "./scroll-reveal.module.css";

type ScrollRevealProps = {
  children: string;
  id?: string;
  className?: string;
  baseOpacity?: number;
  baseRotation?: number;
  blurStrength?: number;
  stagger?: number;
};

// Adapted from React Bits ScrollReveal: word splitting + scroll-linked fade.
export default function ScrollReveal({
  children,
  id,
  className = "",
  baseOpacity = 0.1,
  baseRotation = 3,
  blurStrength = 4,
  stagger = 0.05,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let media: ReturnType<typeof import("gsap").gsap.matchMedia> | undefined;
    const pieces = Array.from(element.querySelectorAll<HTMLElement>("[data-reveal-word]"));

    const restore = () => {
      pieces.forEach((piece) => {
        piece.style.removeProperty("opacity");
        piece.style.removeProperty("filter");
      });
    };

    const initialize = async () => {
      // Keep animation libraries out of the initial bundle and load near the section.
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (disposed) return;

      gsap.registerPlugin(ScrollTrigger);
      media = gsap.matchMedia();
      media.add({
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(width > 800px)",
      }, (context) => {
        if (!context.conditions?.motion) return;

        const state = { progress: 0 };
        const gap = Math.max(0, stagger);
        const span = 0.5;
        const total = span + Math.max(0, pieces.length - 1) * gap;
        const opacity = Math.min(1, Math.max(0, baseOpacity));
        const blur = Math.max(0, blurStrength);
        const previous = pieces.map(() => -1);

        const render = () => {
          const at = state.progress * total;
          pieces.forEach((piece, index) => {
            const progress = Math.min(1, Math.max(0, (at - index * gap) / span));
            // Settled words do not need another DOM write on every frame.
            if (progress === previous[index]) return;
            previous[index] = progress;
            piece.style.opacity = progress === 1 ? "" : String(opacity + (1 - opacity) * progress);
            piece.style.filter = blur && progress < 1 ? `blur(${(blur * (1 - progress)).toFixed(2)}px)` : "";
          });
        };

        const timeline = gsap.timeline({
          defaults: { duration: 1, ease: "none" },
          scrollTrigger: {
            trigger: element,
            start: () => `top bottom-=${0.2 * Math.min(element.offsetHeight, window.innerHeight)}`,
            // Clamp lets the final words finish even in the last section of the page.
            end: "clamp(bottom center)",
            scrub: true,
            invalidateOnRefresh: true,
          },
        });

        render();
        if (baseRotation && context.conditions.desktop) {
          timeline.fromTo(element, { rotate: baseRotation, transformOrigin: "0% 50%" }, { rotate: 0 }, 0);
        }
        timeline.to(state, { progress: 1, onUpdate: render }, 0);
        return restore;
      });
    };

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      // If a chunk cannot load, the server-rendered text remains readable.
      void initialize().catch(restore);
    }, { rootMargin: "200px 0px" });
    observer.observe(element);

    return () => {
      disposed = true;
      observer.disconnect();
      media?.revert();
      restore();
    };
  }, [children, baseOpacity, baseRotation, blurStrength, stagger]);

  return (
    <p ref={containerRef} id={id} className={`${styles.reveal} ${className}`}>
      <span className={styles.srOnly}>{children}</span>
      <span aria-hidden="true">
        {children.split(/(\s+)/).map((word, index) =>
          word.trim() ? <span className={styles.word} data-reveal-word key={index}>{word}</span> : word,
        )}
      </span>
    </p>
  );
}
