"use client";

import { useSyncExternalStore } from "react";
import Masonry, { type MasonryItem } from "@/modules/properties/components/Masonry";
import styles from "./developments.module.css";

const mobileQuery = "(max-width: 640px)";

function subscribe(callback: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getSnapshot() {
  return window.matchMedia(mobileQuery).matches;
}

export default function DevelopmentsGallery({ items }: { items: MasonryItem[] }) {
  const isMobile = useSyncExternalStore(subscribe, getSnapshot, () => false);

  return (
    <Masonry
      key={isMobile ? "mobile" : "desktop"}
      items={isMobile ? items.slice(0, 4) : items}
      className={styles.gallery}
      columnWidth={240}
      gap={12}
      radius={12}
      animateFrom="bottom"
      hoverEffect="zoom"
      captions="hover"
      lightbox
      draggable
      columns="auto"
      stagger={0.05}
      duration={0.6}
      bounce={0.15}
      blurToFocus
      focusOnHover={false}
      parallax={0}
      revealOnScroll
    />
  );
}
