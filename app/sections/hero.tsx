"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./hero.module.css";

type Purpose = "Rent" | "Buy";

const filters = [
  {
    name: "location",
    label: "Location",
    defaultValue: "",
    options: [["", "Select Location"], ["miami", "Miami"], ["los-angeles", "Los Angeles"], ["new-york", "New York"], ["san-francisco", "San Francisco"]],
  },
  {
    name: "type",
    label: "Type",
    defaultValue: "villa",
    options: [["villa", "Villa House"], ["apartment", "Apartment"], ["townhouse", "Townhouse"], ["penthouse", "Penthouse"]],
  },
  {
    name: "style",
    label: "Style",
    defaultValue: "industrial",
    options: [["industrial", "Industrial"], ["modern", "Modern"], ["contemporary", "Contemporary"], ["classic", "Classic"]],
  },
  {
    name: "price",
    label: "Price Range",
    defaultValue: "12000-15000",
    options: [["any", "Any price"], ["0-5000", "Up to 5,000"], ["5000-12000", "5,000–12,000"], ["12000-15000", "12,000–15,000"], ["15000-plus", "15,000+"]],
  },
] as const;

function ArrowUpRight() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 18 18 6M6 6h12v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Hero() {
  const [purpose, setPurpose] = useState<Purpose>("Rent");
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchNotice, setSearchNotice] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchPanel = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  function selectPurpose(value: Purpose) {
    setPurpose(value);
    setSearchNotice(false);
  }

  function explore(value: Purpose) {
    selectPurpose(value);
    setMenuOpen(false);
    searchPanel.current?.scrollIntoView({ block: "nearest" });
    searchPanel.current?.querySelector<HTMLSelectElement>("select")?.focus({ preventScroll: true });
  }

  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <Image
        src="/images/luxury-villa.webp"
        alt="Contemporary luxury villa with white stone architecture, floor-to-ceiling windows and a swimming pool."
        fill
        sizes="(max-width: 760px) 1800px, (max-width: 1200px) 1200px, 100vw"
        preload
        className={styles.background}
      />
      <div className={styles.overlay} aria-hidden="true" />

      <header className={styles.header}>
        <a href="#" className={styles.logo} aria-label="Hofin home">HOFIN</a>
        <button
          ref={menuButton}
          type="button"
          className={styles.menuToggle}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="hero-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span className={menuOpen ? styles.menuIconOpen : styles.menuIcon} aria-hidden="true"><span /><span /></span>
        </button>
        <nav id="hero-navigation" aria-label="Main navigation" className={`${styles.navigation} ${menuOpen ? styles.navigationOpen : ""}`}>
          <button type="button" aria-disabled="true" title="Coming soon">Sell Property</button>
          <button type="button" onClick={() => explore("Buy")}>Buy Property</button>
          <button type="button" onClick={() => explore("Rent")}>Rent</button>
          <a href="#about" onClick={() => setMenuOpen(false)}>About us</a>
          <button type="button" aria-disabled="true" title="Coming soon">Resources</button>
          <button type="button" className={styles.login} aria-disabled="true" title="Coming soon">Login</button>
        </nav>
      </header>

      <div className={styles.intro}>
        <h1 id="hero-heading" className={styles.heading}>
          <span className={styles.headlineRow}>We Bring <span className={styles.muted}>New Experience</span></span>{" "}
          <span className={styles.headlineRow}><span className={styles.muted}>of Your</span> Dream <span className={styles.miniHouse} aria-hidden="true"><Image src="/images/dream-house.svg" alt="" width={100} height={76} /></span> Property</span>
        </h1>
        <p className={styles.subtitle}>Helping you find your dream home, one property at a time. Your<br className={styles.desktopBreak} /> satisfaction is our priority</p>
      </div>

      <div className={`${styles.propertyMarker} ${styles.buyMarker}`} aria-hidden="true"><span />Buy Property</div>
      <div className={`${styles.propertyMarker} ${styles.sellMarker}`} aria-hidden="true">Sell Property<span /></div>
      <div className={`${styles.propertyMarker} ${styles.rentMarker}`} aria-hidden="true"><span />Rent Property</div>

      <form
        ref={searchPanel}
        id="property-search"
        className={styles.searchPanel}
        aria-label="Find your property"
        onSubmit={(event) => {
          event.preventDefault();
          setSearchNotice(true);
        }}
        onChange={() => setSearchNotice(false)}
      >
        <div className={styles.panelTop}>
          <fieldset className={styles.purposeSwitch}>
            <legend className={styles.srOnly}>Property purpose</legend>
            {(["Rent", "Buy"] as const).map((value) => (
              <label key={value} className={styles.purposeOption}>
                <input type="radio" name="purpose" value={value.toLowerCase()} checked={purpose === value} onChange={() => selectPurpose(value)} />
                <span>{value}</span>
              </label>
            ))}
          </fieldset>
          <div className={styles.reviews} aria-label="4.5 out of 5, over 1,000 reviews">
            <div className={styles.avatars} aria-hidden="true">
              {[1, 2, 3].map((number) => <Image key={number} src={`/images/avatar-${number}.jpg`} width={32} height={32} alt="" />)}
            </div>
            <p><span className={styles.star} aria-hidden="true">★</span> <strong>4.5</strong> <span>(1K+ Reviews)</span></p>
          </div>
        </div>

        <div className={styles.filterGrid}>
          {filters.map((filter) => (
            <div className={styles.filter} key={filter.name}>
              <label htmlFor={`hero-${filter.name}`}>{filter.label}</label>
              <div className={styles.selectWrap}>
                {filter.name === "price" && <span className={styles.currency} aria-hidden="true">$</span>}
                <select id={`hero-${filter.name}`} name={filter.name} defaultValue={filter.defaultValue} className={filter.name === "price" ? styles.priceSelect : undefined}>
                  {filter.options.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                </select>
                <svg className={styles.chevron} width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m7 10 5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </div>
            </div>
          ))}
          <button type="submit" className={styles.searchButton}>Search <ArrowUpRight /></button>
        </div>
        <p className={styles.searchNotice} role="status">{searchNotice ? "Property search is coming soon. Your filters are ready to explore." : ""}</p>
      </form>
    </section>
  );
}
