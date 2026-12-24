"use client";

import { useRef, useState, type FormEvent } from "react";
import type { Property } from "../property.types";
import PropertyCard from "./property-card";
import PropertyIcon from "./property-icon";
import styles from "./property-listing.module.css";

const emptyFilters = { search: "", city: "", type: "", bedrooms: "" };
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();

export default function PropertyListing({ properties }: { properties: Property[] }) {
  const resultsRef = useRef<HTMLElement>(null);
  const [draft, setDraft] = useState(emptyFilters);
  const [filters, setFilters] = useState(emptyFilters);
  const [sort, setSort] = useState("featured");
  const cities = [...new Set(properties.map((property) => property.city))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  const types = [...new Set(properties.map((property) => property.type))];
  const hasFilters = Object.values(filters).some(Boolean);
  const results = properties.filter((property) => {
    const searchable = normalize(`${property.name} ${property.city} ${property.neighborhood} ${property.type}`);
    return normalize(filters.search).split(/\s+/).every((term) => searchable.includes(term))
      && (!filters.city || property.city === filters.city)
      && (!filters.type || property.type === filters.type)
      && (!filters.bedrooms || property.bedrooms >= Number(filters.bedrooms));
  }).sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name, "pt-BR");
    if (sort === "largest") return b.area - a.area;
    if (sort === "smallest") return a.area - b.area;
    return 0;
  });

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFilters({ ...draft, search: draft.search.trim() });
    resultsRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      block: "start",
    });
  }

  function clearFilters() {
    setDraft(emptyFilters);
    setFilters(emptyFilters);
  }

  return (
    <>
      <section className={styles.searchSection} aria-labelledby="catalog-heading">
        <form id="catalogo" className={styles.filters} onSubmit={search} role="search" aria-label="Buscar empreendimentos">
          <div className={styles.filterTitle}><PropertyIcon name="filter" /><h1 id="catalog-heading">Encontre seu imóvel</h1></div>
          <label className={styles.search} htmlFor="property-search"><PropertyIcon name="search" /><input id="property-search" type="search" aria-label="Busque por nome, bairro ou cidade" placeholder="Busque por nome, bairro ou cidade" value={draft.search} onChange={(event) => setDraft({ ...draft, search: event.target.value })} /></label>
          <div className={styles.filterRow}>
            <div className={styles.field}><label htmlFor="property-city">Localização</label><select id="property-city" value={draft.city} onChange={(event) => setDraft({ ...draft, city: event.target.value })}><option value="">Todas as cidades</option>{cities.map((city) => <option key={city}>{city}</option>)}</select></div>
            <div className={styles.field}><label htmlFor="property-type">Tipo de imóvel</label><select id="property-type" value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value })}><option value="">Todos os tipos</option>{types.map((type) => <option key={type}>{type}</option>)}</select></div>
            <div className={styles.field}><label htmlFor="property-bedrooms">Quartos</label><select id="property-bedrooms" value={draft.bedrooms} onChange={(event) => setDraft({ ...draft, bedrooms: event.target.value })}><option value="">Qualquer quantidade</option><option value="2">2 ou mais quartos</option><option value="3">3 ou mais quartos</option><option value="4">4 ou mais quartos</option><option value="5">5 ou mais quartos</option></select></div>
            <button className={styles.submit} type="submit"><PropertyIcon name="search" />Buscar imóveis</button>
          </div>
        </form>
      </section>
      <section id="catalog-results" ref={resultsRef} className={styles.section} aria-label="Resultados da busca de empreendimentos">
        <div className={styles.resultBar}>
          <div className={styles.resultCount}><p role="status" aria-live="polite"><strong>{results.length}</strong> {results.length === 1 ? "empreendimento encontrado" : "empreendimentos encontrados"}{filters.search && <> para “{filters.search}”</>}</p>{hasFilters && <button type="button" onClick={clearFilters} className={styles.clear}>Limpar filtros</button>}</div>
          <div className={styles.sort}><label htmlFor="property-sort">Ordenar por</label><select id="property-sort" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Destaques</option><option value="name">Nome: A a Z</option><option value="largest">Maior área</option><option value="smallest">Menor área</option></select></div>
        </div>
        {results.length ? (
          <div className={styles.grid}>
            {results.map((property) => (
              <PropertyCard key={property.id} property={{ ...property, photos: [{ src: property.image, alt: property.alt }, ...(property.gallery ?? [])] }} />
            ))}
          </div>
        ) : <div className={styles.empty}><span><PropertyIcon name="search" /></span><h3>Seu lugar ainda está por aqui.</h3><p>Não encontramos imóveis com esses filtros.<br />Experimente outra busca ou explore todos os empreendimentos.</p><button type="button" className="button" onClick={clearFilters}>Ver todos os empreendimentos</button></div>}
      </section>
    </>
  );
}
