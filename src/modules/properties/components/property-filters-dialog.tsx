"use client";

import Form from "next/form";
import Link from "next/link";
import { useRef } from "react";
import type { PropertyFilters, PropertyType } from "../property.types";
import PropertyIcon from "./property-icon";
import adminStyles from "@/styles/admin.module.css";
import styles from "./property-admin-listing.module.css";

export default function PropertyFiltersDialog({ filters, types }: {
  filters: PropertyFilters;
  types: PropertyType[];
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const count = Object.values(filters).filter(Boolean).length;

  function openFilters() {
    dialogRef.current?.querySelector("form")?.reset();
    dialogRef.current?.showModal();
  }

  return (
    <>
      <button type="button" className={adminStyles.secondaryButton} onClick={openFilters} aria-haspopup="dialog">
        <PropertyIcon name="filter" /> Filtros {count > 0 && <span className={styles.filterCount}>{count}</span>}
      </button>
      <dialog ref={dialogRef} className={styles.filterDialog} aria-labelledby="filter-title">
        <div className={styles.dialogHeading}>
          <div><h2 id="filter-title">Filtrar empreendimentos</h2><p>Encontre imóveis no seu portfólio.</p></div>
          <button type="button" className={styles.iconButton} onClick={() => dialogRef.current?.close()} aria-label="Fechar filtros"><PropertyIcon name="close" /></button>
        </div>
        <Form key={JSON.stringify(filters)} action="/admin/imoveis" className={styles.filterForm} onSubmit={() => dialogRef.current?.close()}>
          <div className={adminStyles.field}>
            <label htmlFor="filter-search">Buscar imóvel</label>
            <input id="filter-search" name="busca" type="search" placeholder="Nome, cidade ou bairro" defaultValue={filters.busca} maxLength={120} />
          </div>
          <div className={adminStyles.field}>
            <label htmlFor="filter-type">Tipo de imóvel</label>
            <select id="filter-type" name="tipo" defaultValue={filters.tipo}>
              <option value="">Todos os tipos</option>
              {types.map((type) => <option key={type.id} value={type.id}>{type.nome}</option>)}
            </select>
          </div>
          <div className={adminStyles.field}>
            <label htmlFor="filter-status">Situação</label>
            <select id="filter-status" name="situacao" defaultValue={filters.situacao}>
              <option value="">Todas as situações</option>
              <option value="ativo">Ativos</option>
              <option value="inativo">Inativos</option>
            </select>
          </div>
          <div className={styles.dialogActions}>
            <Link href="/admin/imoveis" className={adminStyles.secondaryButton} onClick={() => dialogRef.current?.close()}>Limpar filtros</Link>
            <button type="submit" className={adminStyles.primaryButton}>Aplicar filtros</button>
          </div>
        </Form>
      </dialog>
    </>
  );
}
