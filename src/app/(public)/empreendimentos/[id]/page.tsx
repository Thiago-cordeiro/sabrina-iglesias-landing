import type { Metadata } from "next";
import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import Footer from "@/components/layout/footer";
import SiteHeader from "@/components/layout/site-header";
import PageTransition from "@/components/layout/page-transition";
import PropertyIcon from "@/modules/properties/components/property-icon";
import { getPublicProperty } from "@/modules/properties/property.service";
import styles from "./page.module.css";

type Props = { params: Promise<{ id: string }> };
const loadProperty = cache(getPublicProperty);
const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 6 });
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  await io();
  const property = await loadProperty(id);
  if (!property) return { title: "Empreendimento não encontrado | HOFIN" };
  return { title: `${property.nome} | HOFIN`, description: property.descricao ?? `${property.tipo_nome} em ${property.bairro}, ${property.cidade}.`, openGraph: { images: property.photos[0] ? [property.photos[0].src] : [] } };
}

async function PropertyDetails({ params }: Props) {
  const { id } = await params;
  await io();
  const property = await loadProperty(id);
  if (!property) notFound();

  const [cover, ...otherPhotos] = property.photos;
  const location = `${property.bairro}, ${property.cidade}`;
  const address = [property.rua, property.numero, location].filter(Boolean).join(", ");
  const facts = [
    { label: "Área", value: `${number.format(property.metros_quadrados)} m²`, icon: "area" },
    { label: "Quartos", value: number.format(property.quartos), icon: "bed" },
    { label: "Banheiros", value: number.format(property.banheiros), icon: "bath" },
    { label: "Vagas de garagem", value: number.format(property.vagas_garagem), icon: "car" },
  ] as const;
  const amenities = [
    ["Piscina", property.tem_piscina], ["Churrasqueira", property.tem_churrasqueira],
    ["Quadra", property.tem_quadra], ["Parquinho", property.tem_parquinho],
    ["Permite animais", property.permite_animais],
  ] as const;

  return (
    <>
      <nav className={styles.breadcrumb} aria-label="Localização na navegação"><Link href="/empreendimentos"><PropertyIcon name="chevron-left" /> Todos os empreendimentos</Link><span>{property.tipo_nome}</span></nav>
      <section className={styles.hero} aria-labelledby="property-name">
        {cover && <Image src={cover.src} alt={cover.alt} fill priority sizes="100vw" className={styles.photo} />}
        <div className={styles.heroContent}>
          <p className={styles.location}><PropertyIcon name="location" />{location}</p>
          <h1 id="property-name">{property.nome}</h1>
          <div className={styles.heroBottom}>
            <div className={styles.price}><span>Valor do imóvel</span><strong>{currency.format(property.valor_centavos / 100)}</strong></div>
            <div className={styles.actions}>{cover && <a href="#galeria" className={styles.secondary}>Ver fotos ({property.photos.length})</a>}<a href="#contato" className={styles.primary}>Tenho interesse <PropertyIcon name="arrow-up-right" /></a></div>
          </div>
        </div>
      </section>
      <section className={styles.facts} aria-label="Características principais">{facts.map((fact) => <div key={fact.label}><PropertyIcon name={fact.icon} /><strong>{fact.value}</strong><span>{fact.label}</span></div>)}</section>
      <section className={styles.overview} aria-labelledby="overview-heading">
        {otherPhotos[0] && <div className={styles.overviewImage}><Image src={otherPhotos[0].src} alt={otherPhotos[0].alt} fill sizes="(max-width: 760px) 100vw, 55vw" className={styles.photo} /></div>}
        <div className={styles.overviewText}>
          <p className={styles.eyebrow}>{property.tipo_nome} · {property.cidade}</p>
          <h2 id="overview-heading">Sobre o empreendimento</h2>
          {property.descricao && <p className={styles.description}>{property.descricao}</p>}
          <dl className={styles.details}>
            <div><dt>Endereço</dt><dd>{address}</dd></div>
            {property.andar !== null && <div><dt>Andar</dt><dd>{property.andar}</dd></div>}
            {property.pavimentos !== null && <div><dt>Pavimentos</dt><dd>{property.pavimentos}</dd></div>}
            <div><dt>Situação</dt><dd>Disponível</dd></div>
          </dl>
        </div>
      </section>
      <section className={styles.amenities} aria-labelledby="amenities-heading">
        <h2 id="amenities-heading">Diferenciais do imóvel</h2>
        <ul>{amenities.map(([label, available]) => <li key={label} data-available={available}><span aria-hidden="true">{available ? "✓" : "–"}</span>{label}<small>{available ? "Sim" : "Não"}</small></li>)}</ul>
      </section>
      {cover && <section id="galeria" className={styles.gallery} aria-labelledby="gallery-heading">
        <div className={styles.sectionHeading}><h2 id="gallery-heading">Conheça cada espaço</h2><p>{property.photos.length} {property.photos.length === 1 ? "foto" : "fotos"} do empreendimento</p></div>
        <div className={styles.galleryGrid}>{property.photos.map((photo, index) => <a key={photo.src} className={styles.galleryItem} href={photo.src} target="_blank" rel="noopener noreferrer" aria-label={`Abrir ${photo.alt}`}><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 100vw, 50vw" className={styles.photo} /><span>{String(index + 1).padStart(2, "0")} <PropertyIcon name="arrow-up-right" /></span></a>)}</div>
      </section>}
      {!cover && <p className={styles.empty}>Ainda não há fotos cadastradas para este empreendimento.</p>}
    </>
  );
}

export default function DevelopmentPage({ params }: Props) {
  return <PageTransition><Suspense fallback={null}><SiteHeader /></Suspense><main id="inicio" className={styles.page}><Suspense fallback={<div className={styles.loading} role="status">Carregando empreendimento…</div>}><PropertyDetails params={params} /></Suspense></main><Footer searchHref="/empreendimentos#catalogo" /></PageTransition>;
}
