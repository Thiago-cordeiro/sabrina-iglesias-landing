"use client";

import Image from "next/image";
import { gsap } from "gsap";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import styles from "./accordion-gallery.module.css";

export type AccordionGalleryItem = {
  id: string;
  image: string;
  alt: string;
  label: string;
  category: string;
  description: string;
  features: string[];
};

type AccordionGalleryProps = {
  items: AccordionGalleryItem[];
  defaultIndex?: number;
  expandRatio?: number;
  duration?: number;
  trigger?: "hover" | "click";
};

// Adapted from the supplied React Bits AccordionGallery, with scoped styles,
// optimized images, independent selection buttons and a vertical mobile layout.
export default function AccordionGallery({
  items,
  defaultIndex = 0,
  expandRatio = 0.56,
  duration = 0.6,
  trigger = "hover",
}: AccordionGalleryProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const id = useId();
  const [active, setActive] = useState(Math.max(0, Math.min(defaultIndex, items.length - 1)));
  const ratio = Math.max(0.2, Math.min(expandRatio, 0.9));
  const grow = items.length > 1 ? (ratio * (items.length - 1)) / (1 - ratio) : 1;
  const selectedIndex = Math.min(active, items.length - 1);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const measure = () => {
      const usable = root.clientWidth - 12 * Math.max(0, items.length - 1);
      root.style.setProperty("--ag-media-width", `${Math.max(0, usable * ratio * 1.15)}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  }, [items.length, ratio]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 801px)");
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animate = () => {
      const desktop = desktopQuery.matches;
      const reduced = reducedQuery.matches;
      timelineRef.current?.kill();
      const timeline = gsap.timeline({ defaults: { duration: reduced ? 0 : duration, ease: "power3.out" } });
      panelRefs.current.forEach((panel, index) => {
        if (!panel) return;
        const expanded = index === selectedIndex;
        timeline.to(panel, {
          flexGrow: expanded ? grow : 1,
          rotateY: desktop && !expanded ? (index < selectedIndex ? 3 : -3) : 0,
        }, 0);
        timeline.to(panel.querySelector(`.${styles.media}`), {
          xPercent: -50,
          x: desktop && !expanded ? (selectedIndex - index) * 10 : 0,
          "--ag-gray": expanded ? 0 : 0.75,
        }, 0);
        timeline.fromTo(panel.querySelector(`.${styles.details}`), {
          opacity: 0,
          y: expanded && !reduced ? 12 : 0,
        }, { opacity: expanded ? 1 : 0, y: 0 }, expanded && !reduced ? 0.1 : 0);
      });
      timelineRef.current = timeline;
    };
    animate();
    desktopQuery.addEventListener("change", animate);
    reducedQuery.addEventListener("change", animate);
    return () => {
      timelineRef.current?.kill();
      desktopQuery.removeEventListener("change", animate);
      reducedQuery.removeEventListener("change", animate);
    };
  }, [selectedIndex, grow, duration, items]);

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown": next = (index + 1) % items.length; break;
      case "ArrowLeft":
      case "ArrowUp": next = (index - 1 + items.length) % items.length; break;
      case "Home": next = 0; break;
      case "End": next = items.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setActive(next);
    buttonRefs.current[next]?.focus({ preventScroll: true });
  };

  if (!items.length) return null;

  return (
    <div
      ref={rootRef}
      className={styles.gallery}
      style={{ "--ag-expanded-grow": grow } as CSSProperties}
      role="group"
      aria-label="Galeria de empreendimentos em destaque"
    >
      {items.map((item, index) => {
        const expanded = index === selectedIndex;
        const panelId = `${id}-${item.id}`;
        return (
          <article
            key={item.id}
            ref={(element) => { panelRefs.current[index] = element; }}
            className={styles.panel}
            data-active={expanded}
            onPointerEnter={(event) => {
              if (trigger === "hover" && event.pointerType === "mouse") setActive(index);
            }}
          >
            <div className={styles.frame}>
              <div className={styles.media}>
                <Image src={item.image} alt={item.alt} fill sizes="(max-width: 800px) 100vw, 65vw" />
              </div>
              <div className={styles.overlay} />
            </div>
            <button
              type="button"
              id={`${panelId}-button`}
              ref={(element) => { buttonRefs.current[index] = element; }}
              className={styles.select}
              aria-expanded={expanded}
              aria-controls={`${panelId}-details`}
              aria-label={`Explorar ${item.label}`}
              onClick={() => setActive(index)}
              onFocus={() => setActive(index)}
              onKeyDown={(event) => handleKeyDown(index, event)}
            />
            <span className={styles.category} aria-hidden={!expanded}>{item.category}</span>
            <div className={styles.caption}>
              <h3>{item.label}</h3>
              <div
                id={`${panelId}-details`}
                className={styles.details}
                role="region"
                aria-labelledby={`${panelId}-button`}
                aria-hidden={!expanded}
                inert={!expanded}
              >
                <p>{item.description}</p>
                <ul aria-label="Diferenciais">
                  {item.features.map((feature) => <li key={feature}>{feature}</li>)}
                </ul>
              </div>
            </div>
            <span className={styles.indicator} aria-hidden="true">{expanded ? "−" : "+"}</span>
          </article>
        );
      })}
    </div>
  );
}
