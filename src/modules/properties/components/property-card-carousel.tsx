"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { PropertyPhoto } from "../property.types";
import styles from "./property-card-carousel.module.css";

type Props = {
  photos: PropertyPhoto[];
  name: string;
  onOpen?: () => void;
  prioritizeCover?: boolean;
  optimizeImages?: boolean;
};

export default function PropertyCardCarousel({ photos, name, onOpen, prioritizeCover = false, optimizeImages = false }: Props) {
  const galleryRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [slide, setSlide] = useState({ current: 0, previous: -1, direction: 1 });
  const multiple = photos.length > 1;
  const ImageFrame = onOpen ? "button" : "div";

  useEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery || !multiple) return;

    let intersecting = false;
    const updateVisibility = () => setVisible(intersecting && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      updateVisibility();
    });

    observer.observe(gallery);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, [multiple]);

  function goTo(index: number, direction?: number) {
    if (!multiple) return;
    const count = photos.length;
    const current = (index + count) % count;

    setSlide((previous) => {
      if (previous.current === current) return previous;
      const forwardDistance = (current - previous.current + count) % count;
      return {
        current,
        previous: previous.current,
        direction: direction ?? (forwardDistance <= count / 2 ? 1 : -1),
      };
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!multiple || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    goTo(slide.current + direction, direction);
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    suppressClick.current = false;
    if (!multiple || !event.isPrimary || event.button !== 0) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerUp(event: PointerEvent<HTMLElement>) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    pointer.current = null;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dx) >= 35 && Math.abs(dx) > Math.abs(dy)) {
      const direction = dx < 0 ? 1 : -1;
      suppressClick.current = true;
      goTo(slide.current + direction, direction);
    }
  }

  return (
    <div
      ref={galleryRef}
      className={styles.gallery}
      data-multiple={multiple}
      data-playing={visible && !paused}
      onKeyDown={handleKeyDown}
      role="group"
      aria-roledescription="carrossel"
      aria-label={`Fotos de ${name}`}
    >
      <ImageFrame
        type={onOpen ? "button" : undefined}
        className={styles.imageButton}
        onClick={onOpen ? (event) => {
          if (suppressClick.current && event.detail !== 0) {
            suppressClick.current = false;
            return;
          }
          onOpen();
        } : undefined}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => { pointer.current = null; }}
        aria-label={onOpen ? `Ver detalhes de ${name}` : undefined}
        aria-haspopup={onOpen ? "dialog" : undefined}
      >
        <span className={styles.stage} data-direction={slide.direction}>
          {photos.map((photo, index) => {
            const active = index === slide.current;
            if (!active && index !== slide.previous) return null;
            const pose = active ? (slide.previous === -1 ? "current" : "incoming") : index === slide.previous ? "outgoing" : "hidden";

            return (
              <span key={photo.src} className={styles.face} data-pose={pose} aria-hidden={!active}>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  unoptimized={!optimizeImages && /^https?:\/\//.test(photo.src)}
                  loading={prioritizeCover && index === 0 ? "eager" : "lazy"}
                  fetchPriority={prioritizeCover && index === 0 ? "high" : undefined}
                  sizes="(max-width: 640px) calc(100vw - 48px), (max-width: 1000px) 46vw, 420px"
                  className={styles.image}
                  draggable={false}
                />
              </span>
            );
          })}
        </span>
        {onOpen ? <span className={styles.imageLabel}>Conheça o empreendimento</span> : multiple && <span className={styles.controlsShade} />}
      </ImageFrame>
      {multiple && (
        <div className={styles.controls}>
          <div className={styles.bars}>
            {photos.map((photo, index) => (
              <button
                key={photo.src}
                type="button"
                className={styles.bar}
                aria-label={`Exibir foto ${index + 1} de ${photos.length} de ${name}`}
                aria-current={index === slide.current ? "true" : undefined}
                onClick={() => goTo(index)}
              >
                <span className={styles.track}>
                  <span
                    className={styles.fill}
                    data-progress={index === slide.current ? "active" : index < slide.current ? "complete" : "empty"}
                    onAnimationEnd={() => {
                      if (index === slide.current && visible && !paused) goTo(index + 1, 1);
                    }}
                  />
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className={styles.pause}
            data-paused={paused}
            aria-label={paused ? `Reproduzir carrossel de ${name}` : `Pausar carrossel de ${name}`}
            onClick={() => setPaused((value) => !value)}
          >
            <span aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
