"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "./about.module.css";

const photos = [
  {
    src: "/images/about-interior.webp",
    label: "Interior",
    alt: "Light-filled beachfront living room with floating stairs, sculptural cream furniture and panoramic ocean views.",
  },
  {
    src: "/images/luxury-villa.webp",
    label: "Exterior",
    alt: "Contemporary villa with pale stone walls, full-height glass windows and a private swimming pool.",
  },
  {
    src: "/images/about-pool.webp",
    label: "Swimming pool",
    alt: "Turquoise infinity swimming pool on a pale stone terrace overlooking the sea.",
  },
] as const;

function GalleryArrow({ direction }: { direction: "previous" | "next" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={direction === "previous" ? "m14 8-4 4 4 4" : "m10 8 4 4-4 4"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function About() {
  const [activePhoto, setActivePhoto] = useState(0);
  const gallery = useRef<HTMLDivElement>(null);
  const photo = photos[activePhoto];

  function changePhoto(direction: number) {
    setActivePhoto((current) => (current + direction + photos.length) % photos.length);
  }

  return (
    <section id="about" className={styles.about} aria-labelledby="about-heading">
      <div className={styles.introduction}>
        <h2 id="about-heading" className={styles.eyebrow}>ABOUT</h2>
        <p className={styles.description}>
          <span className={styles.emphasis}>
            We&apos;re your trusted partner in real estate. With 10 years of experience in United Kingdom, our team
          </span>{" "}
          of experts is dedicated to providing personalized service and achieving the best possible results. From finding your dream home to selling your property at the right price, we&apos;re here to guide you every step of the way.
        </p>
      </div>

      <div
        ref={gallery}
        className={styles.showcase}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured property photos"
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            changePhoto(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
        tabIndex={0}
      >
        <div className={styles.photo}>
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(max-width: 640px) 1000px, (max-width: 1600px) 100vw, 1600px"
            className={`${styles.propertyImage} ${activePhoto === 1 ? styles.exteriorImage : ""}`}
          />
        </div>

        {activePhoto === 0 && (
          <>
            <div className={`${styles.hotspot} ${styles.balcony}`} aria-hidden="true">
              <span className={styles.hotspotDot} />
              <span className={styles.hotspotLabel}>Balcony 2nd Floor</span>
            </div>
            <div className={`${styles.hotspot} ${styles.sunset}`} aria-hidden="true">
              <span className={styles.hotspotDot} />
              <span className={styles.hotspotLabel}>Sunset view <span className={styles.tinyArrow}>↗</span></span>
            </div>
            <button
              type="button"
              className={styles.poolPreview}
              aria-label="View swimming pool photo"
              onClick={() => {
                setActivePhoto(2);
                gallery.current?.focus({ preventScroll: true });
              }}
            >
              <span className={styles.poolLabel}><span className={styles.hotspotDot} />Swimming pool</span>
              <span className={styles.poolThumbnail}>
                <Image src="/images/about-pool.webp" alt="" fill sizes="120px" />
                <span className={styles.previewIcon} aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" stroke="currentColor" strokeWidth="1.5" /><circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.5" /></svg>
                </span>
              </span>
            </button>
          </>
        )}

        <article className={styles.propertyCard} aria-labelledby="featured-property-title">
          <div>
            <h3 id="featured-property-title" className={styles.propertyTitle}>Shaazz Property III</h3>
            <p className={styles.location}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" stroke="currentColor" strokeWidth="1.5" /><circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.5" /></svg>
              Syracuse, Connecticut
            </p>
            <p className={styles.propertyDescription}>minimalist house on the beach equipped with luxury facilities in its class</p>
          </div>

          <div className={styles.cardFooter}>
            <div className={styles.galleryControls}>
              <button type="button" className={styles.arrowButton} aria-label="Previous property photo" onClick={() => changePhoto(-1)}>
                <GalleryArrow direction="previous" />
              </button>
              <button type="button" className={styles.arrowButton} aria-label="Next property photo" onClick={() => changePhoto(1)}>
                <GalleryArrow direction="next" />
              </button>
              <div className={styles.pagination} role="group" aria-label="Choose property photo">
                {photos.map((item, index) => (
                  <button
                    type="button"
                    key={item.src}
                    aria-label={`Show ${item.label.toLowerCase()} photo`}
                    aria-current={index === activePhoto ? "true" : undefined}
                    className={styles.paginationButton}
                    onClick={() => setActivePhoto(index)}
                  >
                    <span />
                  </button>
                ))}
              </div>
            </div>
            <p className={styles.price}>$19,500.00</p>
          </div>
        </article>
        <p className={styles.srOnly} role="status">{photo.label} photo, {activePhoto + 1} of {photos.length}</p>
      </div>
    </section>
  );
}
