"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./line-sidebar.css";

const FALLOFF_CURVES = {
  linear: (p: number) => p,
  smooth: (p: number) => p * p * (3 - 2 * p),
  sharp: (p: number) => p * p * p,
};

type LineSidebarProps = {
  items: string[];
  hrefs: string[];
  accentColor?: string;
  textColor?: string;
  markerColor?: string;
  showIndex?: boolean;
  showMarker?: boolean;
  proximityRadius?: number;
  maxShift?: number;
  falloff?: keyof typeof FALLOFF_CURVES;
  markerLength?: number;
  markerGap?: number;
  tickScale?: number;
  scaleTick?: boolean;
  itemGap?: number;
  fontSize?: number;
  smoothing?: number;
  defaultActive?: number | null;
  onItemClick?: (index: number, label: string) => void;
  className?: string;
};

// Adapted from React Bits LineSidebar, with links and native touch scrolling.
export default function LineSidebar({
  items,
  hrefs,
  accentColor = "#A855F7",
  textColor = "#c4c4c4",
  markerColor = "#6c6c6c",
  showIndex = true,
  showMarker = true,
  proximityRadius = 100,
  maxShift = 30,
  falloff = "smooth",
  markerLength = 60,
  markerGap = 0,
  tickScale = 0.5,
  scaleTick = true,
  itemGap = 20,
  fontSize = 1.1,
  smoothing = 100,
  defaultActive = null,
  onItemClick,
  className = "",
}: LineSidebarProps) {
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const targetsRef = useRef<number[]>([]);
  const currentRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const focusedRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(defaultActive);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    let last = performance.now();

    function runFrame(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const k = reducedMotionRef.current ? 1 : 1 - Math.exp(-dt / (Math.max(smoothing, 1) / 1000));
      let moving = false;

      itemRefs.current.forEach((item, index) => {
        if (!item) return;
        const target = Math.max(targetsRef.current[index] ?? 0, activeIndex === index || focusedRef.current === index ? 1 : 0);
        const current = currentRef.current[index] ?? 0;
        const next = current + (target - current) * k;
        const settled = Math.abs(target - next) < 0.0015;
        const value = settled ? target : next;
        currentRef.current[index] = value;
        item.style.setProperty("--effect", value.toFixed(4));
        if (!settled) moving = true;
      });

      rafRef.current = moving ? requestAnimationFrame(runFrame) : null;
    }

    rafRef.current = requestAnimationFrame(runFrame);
  }, [activeIndex, smoothing]);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => { reducedMotionRef.current = motion.matches; };
    updateMotion();
    motion.addEventListener("change", updateMotion);
    startLoop();

    return () => {
      motion.removeEventListener("change", updateMotion);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [startLoop]);

  function handlePointerMove(event: PointerEvent<HTMLUListElement>) {
    if (event.pointerType === "touch" || reducedMotionRef.current) return;
    const ease = FALLOFF_CURVES[falloff];
    itemRefs.current.forEach((item, index) => {
      if (!item) return;
      const rect = item.getBoundingClientRect();
      const distance = Math.abs(event.clientY - (rect.top + rect.height / 2));
      targetsRef.current[index] = ease(Math.max(0, 1 - distance / Math.max(proximityRadius, 1)));
    });
    startLoop();
  }

  return (
    <nav
      aria-label="Navegação principal"
      className={`line-sidebar${showMarker ? " line-sidebar--markers" : ""}${scaleTick ? " line-sidebar--scale-tick" : ""}${className ? ` ${className}` : ""}`}
      style={{
        "--accent-color": accentColor,
        "--text-color": textColor,
        "--marker-color": markerColor,
        "--marker-length": `${markerLength}px`,
        "--marker-gap": `${markerGap}px`,
        "--tick-scale": tickScale,
        "--max-shift": `${maxShift}px`,
        "--item-gap": `${itemGap}px`,
        "--font-size": `${fontSize}rem`,
      } as CSSProperties}
    >
      <ul
        className="line-sidebar__list"
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          targetsRef.current = [];
          startLoop();
        }}
      >
        {items.map((label, index) => (
          <li
            key={`${label}-${index}`}
            ref={(element) => { itemRefs.current[index] = element; }}
            className="line-sidebar__item"
          >
            <Link
              href={hrefs[index]}
              className="line-sidebar__link"
              aria-current={activeIndex === index ? "location" : undefined}
              onNavigate={(event) => {
                setActiveIndex(index);
                if (onItemClick) {
                  event.preventDefault();
                  onItemClick(index, label);
                }
              }}
              onFocus={() => { focusedRef.current = index; startLoop(); }}
              onBlur={() => { focusedRef.current = null; startLoop(); }}
            >
              {showMarker && <span className="line-sidebar__marker" aria-hidden="true" />}
              <span className="line-sidebar__label">
                {showIndex && <span className="line-sidebar__index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>}
                <span className="line-sidebar__text">{label}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
