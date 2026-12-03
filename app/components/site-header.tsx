"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import OptionWheel from "./option-wheel";
import styles from "./site-header.module.css";

const destinations = [
  { label: "Início", href: "/#inicio" },
  { label: "Sobre nós", href: "/#about" },
  { label: "Empreendimentos", href: "/empreendimentos" },
  { label: "Contato", href: "#contato" },
];
const labels = destinations.map(({ label }) => label);

export default function SiteHeader({ appearance = "default" }: { appearance?: "default" | "overlay" }) {
  const pathname = usePathname();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pendingHrefRef = useRef<string | null>(null);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[role="listbox"]')?.focus();

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!closing) return;
    let cancelled = false;
    const animations = dialogRef.current?.getAnimations() ?? [];

    // Keep the modal mounted until its exit finishes; reduced motion finishes immediately.
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (cancelled) return;
      const href = pendingHrefRef.current;
      pendingHrefRef.current = null;
      setOpen(false);
      setClosing(false);
      if (href) router.push(href);
    });

    return () => { cancelled = true; };
  }, [closing, router]);

  function closeMenu(href?: string) {
    if (closing) return;
    pendingHrefRef.current = href ?? null;
    setClosing(true);
  }

  function navigate(index: number) {
    const destination = destinations[index];
    if (!destination) return;
    closeMenu(destination.href);
  }

  return (
    <>
      <header className={`${styles.header}${appearance === "overlay" ? ` ${styles.overlay}` : ""}`}>
        <Link href="/" className={styles.logo} aria-label="HOFIN — início">HOFIN</Link>
        <button
          ref={triggerRef}
          type="button"
          className={styles.menuButton}
          aria-label="Abrir menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(true)}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M16 5H3" /><path d="M11 12H3" /><path d="M16 19H3" /><path d="M21 12h-6" />
          </svg>
        </button>
      </header>
      <dialog
        ref={dialogRef}
        id="site-menu"
        className={styles.dialog}
        data-closing={closing}
        aria-label="Menu HOFIN"
        onCancel={(event) => {
          event.preventDefault();
          closeMenu();
        }}
        onClose={() => {
          setOpen(false);
          setClosing(false);
        }}
      >
        <div className={styles.menuTop}>
          <span className={styles.logo}>HOFIN</span>
          <button type="button" className={styles.closeButton} aria-label="Fechar menu" disabled={closing} onClick={() => closeMenu()}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>
        {open && (
          <OptionWheel
            items={labels}
            defaultSelected={pathname === "/empreendimentos" ? 2 : 0}
            textColor="var(--color-on-dark-subtle)"
            activeColor="#ffffff"
            fontSize={3}
            spacing={1.5}
            curve={1}
            tilt={6}
            blur={2}
            fade={0.25}
            smoothing={200}
            inset={80}
            className={styles.wheel}
            describedBy="menu-instructions"
            onActivate={navigate}
          />
        )}
        <p id="menu-instructions" className={styles.instructions}>
          Role ou arraste para explorar. Clique para acessar.
          <span>Use as setas e Enter no teclado. Esc para fechar.</span>
        </p>
      </dialog>
    </>
  );
}
