"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import PropertyIcon from "../../components/property-icon";
import styles from "../admin.module.css";

const emptyProperty = {
  name: "", type: "Apartamento", status: "Lançamento", description: "",
  city: "", neighborhood: "", bedrooms: "", area: "", parking: "", features: "",
};
type Photo = { id: string; file: File; url: string };
const maxPhotos = 12;
const maxFileSize = 10 * 1024 * 1024;
const imageTypes = ["image/jpeg", "image/png", "image/webp"];

function UploadIcon() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 15v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5" /></svg>;
}

export default function PropertyForm() {
  const [property, setProperty] = useState(emptyProperty);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoError, setPhotoError] = useState("");
  const [success, setSuccess] = useState(false);
  const [dragging, setDragging] = useState(false);
  const urls = useRef(new Set<string>());
  const uploadRef = useRef<HTMLInputElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const currentUrls = urls.current;
    return () => { currentUrls.forEach((url) => URL.revokeObjectURL(url)); currentUrls.clear(); };
  }, []);

  function update(field: keyof typeof emptyProperty, value: string) {
    setProperty((current) => ({ ...current, [field]: value }));
    setSuccess(false);
  }

  function addPhotos(files: File[]) {
    setSuccess(false);
    const accepted: Photo[] = [];
    const errors: string[] = [];
    for (const file of files) {
      if (!imageTypes.includes(file.type)) { errors.push(`${file.name}: escolha JPG, PNG ou WebP.`); continue; }
      if (file.size === 0 || file.size > maxFileSize) { errors.push(`${file.name}: o arquivo deve ter entre 1 byte e 10 MB.`); continue; }
      if (photos.some((photo) => photo.file.name === file.name && photo.file.size === file.size && photo.file.lastModified === file.lastModified) || accepted.some((photo) => photo.file.name === file.name && photo.file.size === file.size && photo.file.lastModified === file.lastModified)) continue;
      if (photos.length + accepted.length >= maxPhotos) { errors.push(`Você pode adicionar até ${maxPhotos} imagens.`); break; }
      const url = URL.createObjectURL(file);
      urls.current.add(url);
      accepted.push({ id: crypto.randomUUID(), file, url });
    }
    setPhotos((current) => [...current, ...accepted]);
    setPhotoError(errors.join(" "));
  }

  function removePhoto(id: string) {
    const photo = photos.find((item) => item.id === id);
    if (photo) { URL.revokeObjectURL(photo.url); urls.current.delete(photo.url); }
    setPhotos((current) => current.filter((item) => item.id !== id));
    setPhotoError("");
    setSuccess(false);
  }

  function resetForm() {
    urls.current.forEach((url) => URL.revokeObjectURL(url));
    urls.current.clear();
    setProperty(emptyProperty);
    setPhotos([]);
    setPhotoError("");
    setSuccess(false);
    if (uploadRef.current) uploadRef.current.value = "";
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!photos.length) { setPhotoError("Adicione pelo menos uma imagem para a capa do imóvel."); uploadRef.current?.focus(); return; }
    // Ponto de integração futura: enviar os dados e photos[].file ao backend.
    setSuccess(true);
    requestAnimationFrame(() => feedbackRef.current?.focus());
  }

  return (
    <form className={styles.editorGrid} onSubmit={handleSubmit}>
      <div className={styles.formColumn}>
        <section className={styles.panel} aria-labelledby="details-title">
          <div className={styles.panelHeading}><span className={styles.step}>01</span><div><h2 id="details-title">Sobre o imóvel</h2><p>As informações que apresentam esse novo lar.</p></div></div>
          <div className={styles.fields}>
            <div className={styles.field}><label htmlFor="property-name">Nome do imóvel <span>*</span></label><input id="property-name" name="name" required maxLength={120} pattern=".*\S.*" placeholder="Ex.: Residencial Essência" value={property.name} onChange={(event) => update("name", event.target.value)} /></div>
            <div className={styles.twoColumns}>
              <div className={styles.field}><label htmlFor="property-type">Tipo de imóvel <span>*</span></label><select id="property-type" name="type" value={property.type} onChange={(event) => update("type", event.target.value)}><option>Apartamento</option><option>Casa</option></select></div>
              <div className={styles.field}><label htmlFor="property-status">Estágio do imóvel <span>*</span></label><select id="property-status" name="status" value={property.status} onChange={(event) => update("status", event.target.value)}><option>Lançamento</option><option>Em construção</option><option>Pronto para morar</option></select></div>
            </div>
            <div className={styles.field}><label htmlFor="description">Descrição <span>*</span></label><textarea id="description" name="description" required maxLength={2000} rows={4} placeholder="Conte o que torna este imóvel especial..." value={property.description} onChange={(event) => update("description", event.target.value)} /><span className={styles.fieldHint}>{property.description.length}/2.000 caracteres</span></div>
          </div>
        </section>
        <section className={styles.panel} aria-labelledby="location-title">
          <div className={styles.panelHeading}><span className={styles.step}>02</span><div><h2 id="location-title">Localização e detalhes</h2><p>O endereço e os espaços que fazem a diferença.</p></div></div>
          <div className={styles.fields}>
            <div className={styles.twoColumns}>
              <div className={styles.field}><label htmlFor="city">Cidade <span>*</span></label><input id="city" name="city" required maxLength={100} pattern=".*\S.*" placeholder="Ex.: São Paulo" value={property.city} onChange={(event) => update("city", event.target.value)} /></div>
              <div className={styles.field}><label htmlFor="neighborhood">Bairro <span>*</span></label><input id="neighborhood" name="neighborhood" required maxLength={100} pattern=".*\S.*" placeholder="Ex.: Vila Mariana" value={property.neighborhood} onChange={(event) => update("neighborhood", event.target.value)} /></div>
            </div>
            <div className={styles.threeColumns}>
              <div className={styles.field}><label htmlFor="bedrooms">Quartos <span>*</span></label><input id="bedrooms" name="bedrooms" type="number" required min="0" max="100" step="1" placeholder="0" value={property.bedrooms} onChange={(event) => update("bedrooms", event.target.value)} /></div>
              <div className={styles.field}><label htmlFor="area">Área (m²) <span>*</span></label><input id="area" name="area" type="number" required min="0.01" max="1000000" step="0.01" placeholder="0" value={property.area} onChange={(event) => update("area", event.target.value)} /></div>
              <div className={styles.field}><label htmlFor="parking">Vagas <span>*</span></label><input id="parking" name="parking" type="number" required min="0" max="100" step="1" placeholder="0" value={property.parking} onChange={(event) => update("parking", event.target.value)} /></div>
            </div>
            <div className={styles.field}><label htmlFor="features">Diferenciais <span className={styles.optional}>(opcional)</span></label><input id="features" name="features" maxLength={500} placeholder="Piscina, varanda gourmet, academia" value={property.features} onChange={(event) => update("features", event.target.value)} /><span className={styles.fieldHint}>Separe os diferenciais por vírgula.</span></div>
          </div>
        </section>
        <section className={styles.panel} aria-labelledby="photos-title">
          <div className={styles.panelHeading}><span className={styles.step}>03</span><div><h2 id="photos-title">Imagens do imóvel</h2><p>Escolha os melhores ângulos para contar essa história.</p></div><span className={styles.photoCount}>{photos.length}/{maxPhotos}</span></div>
          <div className={`${styles.dropzone}${dragging ? ` ${styles.dragging}` : ""}`} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }} onDrop={(event) => { event.preventDefault(); setDragging(false); addPhotos(Array.from(event.dataTransfer.files)); }}>
            <div className={styles.uploadSymbol}><UploadIcon /></div><strong>Arraste suas imagens até aqui</strong><span>ou selecione os arquivos no seu dispositivo</span>
            <label className={styles.uploadButton}>Selecionar imagens<input ref={uploadRef} className={styles.fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Selecionar imagens do imóvel" aria-describedby="upload-hint photo-error" aria-invalid={Boolean(photoError)} onChange={(event) => { addPhotos(Array.from(event.target.files ?? [])); event.target.value = ""; }} /></label>
            <small id="upload-hint">JPG, PNG ou WebP · até 10 MB por imagem · máximo de {maxPhotos}</small>
          </div>
          <p id="photo-error" className={styles.error} role="alert">{photoError}</p>
          {photos.length > 0 && <><p className={styles.photoHint}>A imagem de capa aparece na apresentação do imóvel.</p><div className={styles.photoGrid}>{photos.map((photo, index) => <div key={photo.id} className={styles.photoTile}>
            <Image src={photo.url} alt={`Imagem selecionada: ${photo.file.name}`} fill sizes="(max-width: 600px) 40vw, 200px" unoptimized />
            <button type="button" className={styles.removePhoto} aria-label={`Remover ${photo.file.name}`} onClick={() => removePhoto(photo.id)}><PropertyIcon name="close" /></button>
            <button type="button" className={styles.coverButton} aria-label={`Usar ${photo.file.name} como capa`} aria-pressed={index === 0} onClick={() => { setPhotos((current) => [photo, ...current.filter((item) => item.id !== photo.id)]); setSuccess(false); }}>{index === 0 ? "✓ Capa" : "Definir como capa"}</button>
          </div>)}</div></>}
        </section>
        <div className={styles.formActions}><span>* Campos obrigatórios</span><div><button type="button" className={styles.secondaryButton} onClick={resetForm}>Limpar</button><button type="submit" className={styles.primaryButton}>Salvar imóvel <span aria-hidden="true">→</span></button></div></div>
        {success && <div ref={feedbackRef} tabIndex={-1} role="status" className={styles.success}><strong>Cadastro conferido!</strong> Esta é uma demonstração: os dados e as imagens não foram salvos nem publicados.</div>}
      </div>
      <aside className={styles.previewColumn} aria-labelledby="preview-title">
        <div className={styles.previewHeading}><h2 id="preview-title">Prévia do imóvel</h2><span>EM TEMPO REAL</span></div>
        <article className={styles.previewCard}>
          <div className={styles.previewImage}>{photos[0] ? <Image src={photos[0].url} alt={`Capa de ${property.name || "novo imóvel"}`} fill sizes="(max-width: 1000px) 90vw, 380px" unoptimized /> : <div className={styles.previewPlaceholder}><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m3 17 5-5 4 4 4-6 5 7" /></svg><span>A próxima história começa<br />com uma boa imagem.</span></div>}<span className={styles.previewStatus}>{property.status}</span></div>
          <div className={styles.previewBody}><span className={styles.propertyType}>{property.type}</span><h3>{property.name.trim() || "Nome do imóvel"}</h3><p className={styles.previewLocation}><PropertyIcon name="location" />{[property.neighborhood.trim(), property.city.trim()].filter(Boolean).join(", ") || "Bairro, cidade"}</p><ul className={styles.previewFacts}><li><PropertyIcon name="bed" />{property.bedrooms || "–"} quartos</li><li><PropertyIcon name="area" />{property.area ? Number(property.area).toLocaleString("pt-BR") : "–"} m²</li><li><PropertyIcon name="car" />{property.parking || "–"} vagas</li></ul>{property.description.trim() && <p className={styles.previewDescription}>{property.description}</p>}{property.features.trim() && <div className={styles.featureTags}>{property.features.split(",").map((item) => item.trim()).filter(Boolean).map((feature, index) => <span key={`${feature}-${index}`}>{feature}</span>)}</div>}</div>
        </article>
        <p className={styles.previewNote}>Uma primeira impressão do seu novo cadastro. A prévia acompanha as informações que você preencher.</p>
      </aside>
    </form>
  );
}
