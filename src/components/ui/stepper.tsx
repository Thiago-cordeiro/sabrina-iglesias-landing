"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./stepper.module.css";

const SPRING = "linear(0, 0.0603, 0.2033, 0.3821, 0.5633, 0.7258, 0.8584, 0.9574, 1.0242, 1.0634, 1.0809, 1.0828, 1.0747, 1.0613, 1.046, 1.0313, 1.0186, 1.0085, 1.0012, 0.9965, 0.994, 0.9931, 0.9933, 0.9941, 0.9953, 0.9966, 0.9978, 0.9988, 1)";
const SETTLE = "cubic-bezier(0.22, 1, 0.36, 1)";

type Step = { title: string; content: ReactNode };

type Props = {
  steps: Step[];
  current: number;
  onStepChange: (step: number) => void;
  disabled?: boolean;
  footer: ReactNode;
};

export function StepperCheck() {
  return (
    <svg className={styles.check} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 4 4L19 6" pathLength="24" />
    </svg>
  );
}

export default function Stepper({ steps, current, onStepChange, disabled, footer }: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const panes = useRef<Array<HTMLDivElement | null>>([]);
  const [view, setView] = useState({ current, previous: null as number | null, id: 0 });

  if (view.current !== current) {
    setView({ current, previous: view.current, id: view.id + 1 });
  }

  useLayoutEffect(() => {
    if (view.previous === null) return;
    const viewport = viewportRef.current;
    const pane = panes.current[view.current - 1];
    const leaving = panes.current[view.previous - 1];
    const finish = () => setView((state) => state.id === view.id ? { ...state, previous: null } : state);
    if (!viewport || !pane || !leaving || typeof viewport.animate !== "function") {
      const frame = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(frame);
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spring = CSS.supports("transition-timing-function", "linear(0, 1)") ? SPRING : "cubic-bezier(0.34, 1.4, 0.64, 1)";
    const direction = view.current > view.previous ? 1 : -1;
    const shift = reduced ? 0 : 36;
    const from = viewport.getAnimations().length ? viewport.getBoundingClientRect().height : leaving.offsetHeight;

    for (const element of [viewport, ...panes.current]) {
      element?.getAnimations().forEach((animation) => animation.cancel());
    }

    const to = pane.offsetHeight;
    if (Math.abs(from - to) > 0.5) {
      viewport.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: reduced ? 200 : 560, easing: reduced ? SETTLE : spring });
    }

    if (shift) {
      pane.animate([{ transform: `translateX(${direction * shift}px)` }, { transform: "none" }], { duration: 560, easing: spring });
    }
    pane.animate([{ opacity: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
    leaving.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "cubic-bezier(0.2, 0, 0.4, 1)", fill: "forwards" });
    const exit = leaving.animate([{ transform: "none" }, { transform: `translateX(${-direction * shift}px)` }], { duration: 200, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" });
    exit.onfinish = finish;
  }, [view]);

  return (
    <div className={styles.stepper}>
      <nav className={styles.track} aria-label="Etapas do formulário" style={{ "--step-count": steps.length, "--step-index": current - 1 } as CSSProperties}>
        <span className={styles.glider} aria-hidden="true" />
        {steps.map(({ title }, index) => {
          const number = index + 1;
          const status = number < current ? "complete" : number === current ? "active" : "upcoming";
          return (
            <button key={title} type="button" className={styles.segment} data-status={status} aria-label={`Etapa ${number}: ${title}`} aria-current={number === current ? "step" : undefined} disabled={disabled} onClick={() => onStepChange(number)}>
              <span className={styles.badge} aria-hidden="true">{status === "complete" ? <StepperCheck /> : number}</span>
              <span className={styles.title}>{title}</span>
            </button>
          );
        })}
      </nav>
      <div ref={viewportRef} className={styles.viewport}>
        {steps.map(({ title, content }, index) => {
          const number = index + 1;
          const active = number === current;
          const leaving = number === view.previous;
          return (
            <div key={title} ref={(element) => { panes.current[index] = element; }} className={styles.pane} data-form-step={number} data-leaving={leaving || undefined} hidden={!active && !leaving} inert={!active} role="group" aria-label={title} tabIndex={-1}>
              {content}
            </div>
          );
        })}
      </div>
      <div className={styles.footer}>{footer}</div>
    </div>
  );
}
