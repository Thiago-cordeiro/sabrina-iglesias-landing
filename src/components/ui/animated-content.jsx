"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const WIPES = {
  up: "linear-gradient(to top, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
  down: "linear-gradient(to bottom, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
  left: "linear-gradient(to left, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
  right: "linear-gradient(to right, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
  center: "radial-gradient(farthest-corner at 50% 50%, #000 calc(var(--ac-wipe) * 140% - 40%), transparent calc(var(--ac-wipe) * 140%))",
};

// A single observer keeps all scroll triggers aligned when streamed content
// (such as the property gallery) or filtered results change the page height.
let layoutObserver;
let layoutSubscribers = 0;
let refreshFrame = 0;

function observeLayout() {
  if (typeof ResizeObserver === "undefined") return () => {};
  layoutSubscribers += 1;
  if (!layoutObserver) {
    layoutObserver = new ResizeObserver(() => {
      if (refreshFrame) return;
      refreshFrame = requestAnimationFrame(() => {
        refreshFrame = 0;
        ScrollTrigger.refresh();
      });
    });
    layoutObserver.observe(document.body);
  }
  return () => {
    layoutSubscribers -= 1;
    if (layoutSubscribers > 0) return;
    layoutObserver?.disconnect();
    layoutObserver = undefined;
    cancelAnimationFrame(refreshFrame);
    refreshFrame = 0;
  };
}

/**
 * @typedef {import('react').HTMLAttributes<HTMLElement> & {
 *   children: import('react').ReactNode,
 *   as?: keyof import('react').JSX.IntrinsicElements,
 *   container?: string | HTMLElement | Window,
 *   distance?: number,
 *   direction?: 'vertical' | 'horizontal',
 *   reverse?: boolean,
 *   duration?: number,
 *   ease?: string,
 *   initialOpacity?: number,
 *   animateOpacity?: boolean,
 *   scale?: number,
 *   blur?: number,
 *   rotate?: number,
 *   tilt?: number,
 *   wipe?: 'none' | 'up' | 'down' | 'left' | 'right' | 'center',
 *   threshold?: number,
 *   delay?: number,
 *   stagger?: number,
 *   staggerFrom?: 'start' | 'end' | 'center' | 'edges' | 'random',
 *   trigger?: 'scroll' | 'mount',
 *   once?: boolean,
 *   scrub?: boolean | number,
 *   disappearAfter?: number,
 *   disappearDuration?: number,
 *   disappearEase?: string,
 *   onStart?: () => void,
 *   onComplete?: () => void,
 *   onDisappearanceComplete?: () => void,
 * }} AnimatedContentProps
 */

// Adapted from React Bits AnimatedContent. Keep SSR content visible and allow
// semantic elements in place of a div, without changing existing CSS layouts.
/** @param {AnimatedContentProps} props */
export default function AnimatedContent({
  children,
  as: Tag = "div",
  container,
  distance = 100,
  direction = "vertical",
  reverse = false,
  duration = 0.8,
  ease = "power3.out",
  initialOpacity = 0,
  animateOpacity = true,
  scale = 1,
  blur = 0,
  rotate = 0,
  tilt = 0,
  wipe = "none",
  threshold = 0.1,
  delay = 0,
  stagger = 0,
  staggerFrom = "start",
  trigger = "scroll",
  once = true,
  scrub = false,
  disappearAfter = 0,
  disappearDuration = 0.5,
  disappearEase = "power3.in",
  onStart,
  onComplete,
  onDisappearanceComplete,
  className = "",
  style,
  ...props
}) {
  const ref = useRef(null);
  const callbacksRef = useRef({ onStart, onComplete, onDisappearanceComplete });

  useIsomorphicLayoutEffect(() => {
    callbacksRef.current = { onStart, onComplete, onDisappearanceComplete };
  }, [onStart, onComplete, onDisappearanceComplete]);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    let scroller = container || document.getElementById("snap-main-container") || window;
    if (typeof scroller === "string") scroller = document.querySelector(scroller) || window;

    const media = gsap.matchMedia(el);
    media.add({ motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
      if (context.conditions.reduce) {
        callbacksRef.current.onComplete?.();
        return;
      }

      const targets = stagger > 0 && el.children.length ? Array.from(el.children) : [el];
      const horizontal = direction === "horizontal";
      const axis = horizontal ? "x" : "y";
      const sign = reverse ? -1 : 1;
      const mask = WIPES[wipe];
      const from = {
        [axis]: distance * sign,
        scale,
        opacity: animateOpacity ? initialOpacity : 1,
      };
      const to = { [axis]: 0, scale: 1, opacity: 1, duration, ease };

      if (blur > 0) {
        from.filter = `blur(${blur}px)`;
        to.filter = "blur(0px)";
      }
      if (rotate) {
        from.rotation = rotate * sign;
        to.rotation = 0;
      }
      if (tilt) {
        const tiltAxis = horizontal ? "rotationY" : "rotationX";
        from[tiltAxis] = horizontal ? -tilt * sign : tilt * sign;
        to[tiltAxis] = 0;
        from.transformPerspective = 900;
        to.transformPerspective = 900;
      }
      if (mask) {
        gsap.set(targets, { maskImage: mask, webkitMaskImage: mask });
        from["--ac-wipe"] = 0;
        to["--ac-wipe"] = 1;
      }
      if (stagger > 0) to.stagger = { each: stagger, from: staggerFrom };

      const settle = () => {
        if (scrub || !once) return;
        const clearProps = ["transform", "opacity"];
        if (blur > 0) clearProps.push("filter");
        if (mask) clearProps.push("maskImage", "webkitMaskImage", "--ac-wipe");
        gsap.set(targets, { clearProps: clearProps.join(",") });
      };

      const disappear = () => {
        if (disappearAfter <= 0) return;
        const out = {
          [axis]: -distance * sign,
          scale: 0.8,
          opacity: animateOpacity ? initialOpacity : 0,
          delay: disappearAfter,
          duration: disappearDuration,
          ease: disappearEase,
          onComplete: () => callbacksRef.current.onDisappearanceComplete?.(),
        };
        if (blur > 0) out.filter = `blur(${blur}px)`;
        if (stagger > 0) out.stagger = { each: stagger, from: staggerFrom };
        gsap.to(targets, out);
      };

      // Register callback-created tweens with the context as well so they are
      // disposed on navigation and when the motion preference changes.
      const complete = context.add(null, () => {
        settle();
        if (once && !scrub) disappear();
        callbacksRef.current.onComplete?.();
      });
      const timeline = gsap.timeline({
        paused: true,
        onStart: () => callbacksRef.current.onStart?.(),
        onComplete: complete,
      });
      timeline.fromTo(targets, from, to, scrub ? 0 : Math.max(delay, 0));

      const revealOnFocus = () => {
        if (!scrub && timeline.progress() < 1) timeline.progress(1);
      };
      el.addEventListener("focusin", revealOnFocus);

      if (trigger === "mount") {
        timeline.play();
      } else {
        const position = (1 - Math.min(1, Math.max(0, threshold))) * 100;
        const start = `top ${position}%`;
        if (scrub) {
          ScrollTrigger.create({
            trigger: el,
            scroller,
            start,
            end: `clamp(top ${Math.max(position - 45, 5)}%)`,
            scrub: scrub === true ? true : Math.max(Number(scrub) || 0, 0.01),
            animation: timeline,
          });
        } else {
          ScrollTrigger.create({
            trigger: el,
            scroller,
            start,
            once,
            onEnter: () => timeline.play(),
            onLeaveBack: once ? undefined : () => timeline.reverse(),
          });
        }
      }

      const stopObserving = trigger === "scroll" ? observeLayout() : () => {};
      return () => {
        el.removeEventListener("focusin", revealOnFocus);
        stopObserving();
      };
    });

    return () => media.revert();
  }, [
    Tag, container, distance, direction, reverse, duration, ease, initialOpacity,
    animateOpacity, scale, blur, rotate, tilt, wipe, threshold, delay, stagger,
    staggerFrom, trigger, once, scrub, disappearAfter, disappearDuration, disappearEase,
  ]);

  return <Tag ref={ref} className={className} style={style} {...props}>{children}</Tag>;
}
