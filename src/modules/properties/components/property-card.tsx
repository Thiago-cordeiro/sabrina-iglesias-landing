"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import type { PropertyCardData } from "../property.types";
import PropertyCardCarousel from "./property-card-carousel";
import PropertyIcon from "./property-icon";
import styles from "./property-card.module.css";

const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const numberFormatter = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 6 });

function PropertyFacts({ property }: { property: PropertyCardData }) {
  const format = (value?: number) => value == null ? "–" : numberFormatter.format(value);

  return (
    <ul className={styles.facts} aria-label="Características do imóvel">
      <li><PropertyIcon name="bed" />{format(property.bedrooms)} quartos</li>
      <li><PropertyIcon name="area" />{format(property.area)} m²</li>
      <li><PropertyIcon name="car" />{format(property.parking)} vagas</li>
      {property.bathrooms != null && <li><PropertyIcon name="bath" />{format(property.bathrooms)} banheiros</li>}
    </ul>
  );
}

function PropertyFeatures({ features }: { features?: string[] }) {
  if (!features?.length) return null;
  return (
    <ul className={styles.features}>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
  );
}

type Props = {
  property: PropertyCardData;
  variant?: "public" | "admin" | "preview";
  editHref?: string;
  detailsHref?: string;
  prioritizeCover?: boolean;
};

export default function PropertyCard({ property, variant = "public", editHref, detailsHref, prioritizeCover = false }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const openDetails = () => {
    setDetailsOpen(true);
    dialogRef.current?.showModal();
  };
  const hasDetails = variant !== "admin";
  const Heading = variant === "admin" ? "h2" : "h3";
  const name = property.name || "Nome do imóvel";
  const type = property.type || "Tipo de imóvel";
  const location = [property.neighborhood, property.city].filter(Boolean).join(", ") || "Bairro, cidade";
  const price = property.price == null ? "Sob consulta" : currencyFormatter.format(property.price);
  const priceLabel = property.price != null && property.priceIsIllustrative ? "Valor ilustrativo" : "Valor do imóvel";
  const cover = property.photos[0];

  return (
    <article className={styles.card} data-variant={variant}>
      <div className={styles.media}>
        {cover ? (
          <PropertyCardCarousel
            key={JSON.stringify(property.photos.map((photo) => photo.src))}
            photos={property.photos}
            name={name}
            prioritizeCover={prioritizeCover}
            optimizeImages={variant === "public"}
            onOpen={hasDetails ? openDetails : undefined}
          />
        ) : (
          <div className={styles.placeholder}>
            <PropertyIcon name="building" />
            <span>Nenhuma foto adicionada</span>
          </div>
        )}
        {property.active != null && (
          <span className={styles.status} data-active={property.active}>{property.active ? "Ativo" : "Inativo"}</span>
        )}
      </div>
      <div className={styles.body}>
        <p className={styles.type}>{type}</p>
        <Heading>{hasDetails ? <button type="button" onClick={openDetails} aria-haspopup="dialog">{name}</button> : name}</Heading>
        <p className={styles.location}><PropertyIcon name="location" />{location}</p>
        <p className={styles.price}><span>{priceLabel}</span>{price}</p>
        <PropertyFacts property={property} />
        {variant === "preview" && (
          <>
            {property.description && <p className={styles.description}>{property.description}</p>}
            <PropertyFeatures features={property.features} />
          </>
        )}
        {hasDetails && (
          <div className={styles.footer}>
            {detailsHref ? <Link href={detailsHref} className={styles.viewButton}>Ver empreendimento <PropertyIcon name="arrow-up-right" /></Link> : <button type="button" className={styles.viewButton} disabled>
              Ver empreendimento <PropertyIcon name="arrow-up-right" />
            </button>}
          </div>
        )}
        {editHref && (
          <div className={styles.footer}>
            <Link href={editHref} className={styles.editButton} aria-label={`Editar empreendimento ${name}`}>
              <PropertyIcon name="edit" /> Editar empreendimento <PropertyIcon name="arrow-up-right" />
            </Link>
          </div>
        )}
      </div>
      {hasDetails && <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId} onClose={() => setDetailsOpen(false)} onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current?.close(); }}>
        <div className={styles.dialogContent}>
          <button type="button" className={styles.close} onClick={() => dialogRef.current?.close()} aria-label="Fechar detalhes" autoFocus><PropertyIcon name="close" /></button>
          {detailsOpen && cover && <div className={styles.detailImage}><Image src={cover.src} alt={cover.alt} fill unoptimized={variant !== "public" && /^https?:\/\//.test(cover.src)} sizes="(max-width: 720px) 90vw, 680px" className={styles.image} /></div>}
          <div className={styles.detailBody} data-cover={Boolean(cover)}>
            <p className={styles.type}>{type}{property.status && ` · ${property.status}`}</p>
            <h2 id={titleId}>{name}</h2>
            <p className={styles.location}><PropertyIcon name="location" />{location}</p>
            <p className={styles.price}><span>{priceLabel}</span>{price}</p>
            {property.description && <p className={styles.description}>{property.description}</p>}
            <PropertyFacts property={property} />
            <PropertyFeatures features={property.features} />
            {variant === "public" && <a className="button" href="#contato" onClick={() => dialogRef.current?.close()}>Tenho interesse</a>}
            {property.priceIsIllustrative && <p className={styles.note}>Imagens e informações ilustrativas.</p>}
          </div>
        </div>
      </dialog>}
    </article>
  );
}

