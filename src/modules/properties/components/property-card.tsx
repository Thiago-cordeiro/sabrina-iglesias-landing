"use client";

import Image from "next/image";
import { useId, useRef } from "react";
import type { Property } from "../property.types";
import PropertyIcon from "./property-icon";
import styles from "./property-card.module.css";

const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export default function PropertyCard({ property }: { property: Property }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const price = property.price == null ? "Sob consulta" : currencyFormatter.format(property.price);
  const priceLabel = property.price != null && property.priceIsIllustrative ? "Valor ilustrativo" : "Valor do imóvel";

  return (
    <article className={styles.card}>
      <button className={styles.imageButton} onClick={() => dialogRef.current?.showModal()} aria-label={`Ver detalhes de ${property.name}`} aria-haspopup="dialog">
        <Image src={property.image} alt={property.alt} fill sizes="(max-width: 640px) calc(100vw - 48px), (max-width: 1000px) 46vw, 420px" className={styles.image} />
        <span className={styles.imageLabel}>Conheça o empreendimento</span>
      </button>
      <div className={styles.body}>
        <p className={styles.type}>{property.type}</p>
        <h3><button onClick={() => dialogRef.current?.showModal()} aria-haspopup="dialog">{property.name}</button></h3>
        <p className={styles.location}><PropertyIcon name="location" />{property.neighborhood}, {property.city}</p>
        <p className={styles.price}><span>{priceLabel}</span>{price}</p>
        <ul className={styles.facts} aria-label="Características do imóvel">
          <li><PropertyIcon name="bed" />{property.bedrooms} quartos</li>
          <li><PropertyIcon name="area" />{property.area} m²</li>
          <li><PropertyIcon name="car" />{property.parking} vagas</li>
        </ul>
      </div>
      <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId} onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}>
        <div className={styles.dialogContent}>
          <button className={styles.close} onClick={() => dialogRef.current?.close()} aria-label="Fechar detalhes" autoFocus><PropertyIcon name="close" /></button>
          <div className={styles.detailImage}><Image src={property.image} alt={property.alt} fill sizes="(max-width: 720px) 90vw, 680px" className={styles.image} /></div>
          <div className={styles.detailBody}>
            <p className={styles.type}>{property.type} · {property.status}</p>
            <h2 id={titleId}>{property.name}</h2>
            <p className={styles.location}><PropertyIcon name="location" />{property.neighborhood}, {property.city}</p>
            <p className={styles.price}><span>{priceLabel}</span>{price}</p>
            <p className={styles.description}>{property.description}</p>
            <ul className={styles.facts}>
              <li><PropertyIcon name="bed" />{property.bedrooms} quartos</li>
              <li><PropertyIcon name="area" />{property.area} m²</li>
              <li><PropertyIcon name="car" />{property.parking} vagas</li>
            </ul>
            <ul className={styles.features}>{property.features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
            <a className="button" href="#contato" onClick={() => dialogRef.current?.close()}>Tenho interesse</a>
            <p className={styles.note}>Imagens e informações ilustrativas.</p>
          </div>
        </div>
      </dialog>
    </article>
  );
}
