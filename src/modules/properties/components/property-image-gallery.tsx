"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "@/styles/admin.module.css";
import type { PropertyImage } from "../property.types";
import galleryStyles from "./property-image-gallery.module.css";

type Props = {
  propertyId: string;
  images: PropertyImage[] | null;
  onImagesChange: (images: PropertyImage[]) => void;
  onBusyChange: (busy: boolean) => void;
};

export default function PropertyImageGallery({ propertyId, images, onImagesChange, onBusyChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [feedback, setFeedback] = useState<{ error: boolean; message: string } | null>(null);
  const endpoint = `/api/admin/imoveis/${propertyId}/imagens`;

  async function request(init?: RequestInit) {
    const response = await fetch(endpoint, init);
    const result: { images?: PropertyImage[]; error?: string } = await response.json();
    if (!response.ok || !result.images) throw new Error(result.error ?? "Não foi possível concluir a operação.");
    onImagesChange(result.images);
  }

  async function run(operation: () => Promise<void>, message: string) {
    if (busy) return;
    setBusy(true);
    onBusyChange(true);
    setFeedback(null);
    try {
      await operation();
      setFeedback({ error: false, message });
    } catch (error) {
      setFeedback({ error: true, message: error instanceof Error ? error.message : "Não foi possível concluir a operação." });
    } finally {
      setBusy(false);
      onBusyChange(false);
      setProgress("");
    }
  }

  function addImages(files: File[]) {
    if (!files.length) return;
    void run(async () => {
      const failures: string[] = [];
      for (const [index, file] of files.entries()) {
        setProgress(`Enviando ${index + 1} de ${files.length}…`);
        const body = new FormData();
        body.set("imagem", file);
        try {
          await request({ method: "POST", body });
        } catch (error) {
          failures.push(`${file.name}: ${error instanceof Error ? error.message : "Falha ao enviar."}`);
        }
      }
      if (failures.length) {
        // Refresh the gallery if an upload response was lost after the server saved it.
        await request().catch(() => undefined);
        throw new Error(failures.join(" | "));
      }
    }, files.length === 1 ? "Imagem adicionada com sucesso." : "Imagens adicionadas com sucesso.");
  }

  function updateImage(imageId: string, action: "principal" | "up" | "down") {
    void run(() => request({
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageId, action }),
    }), action === "principal" ? "Imagem principal atualizada." : "Ordem das imagens atualizada.");
  }

  return (
    <section id="imagens" className={styles.panel} aria-labelledby="images-title" aria-busy={busy}>
      <div className={styles.panelHeading}>
        <div><h2 id="images-title">Imagens do imóvel</h2><p>Adicione fotos, defina a imagem principal e organize a galeria.</p></div>
      </div>
      {images === null ? (
        <div className={galleryStyles.empty}>
          <p>Não foi possível carregar a galeria.</p>
          <button type="button" className={styles.secondaryButton} disabled={busy} onClick={() => void run(() => request(), "Galeria carregada.")}>Tentar novamente</button>
        </div>
      ) : (
        <>
          <ol className={galleryStyles.grid}>
            {images.map((image, index) => (
              <li className={galleryStyles.card} key={image.id}>
                <div className={galleryStyles.photo}>
                  <Image src={image.url} alt={`Foto ${index + 1} do imóvel`} fill unoptimized />
                  {image.principal && <span className={galleryStyles.badge}>Principal</span>}
                </div>
                <div className={galleryStyles.controls}>
                  <span className={galleryStyles.number}>Foto {index + 1}</span>
                  <div className={galleryStyles.order}>
                    <button type="button" disabled={busy || index === 0} onClick={() => updateImage(image.id, "up")} aria-label={`Mover foto ${index + 1} para antes`}>↑</button>
                    <button type="button" disabled={busy || index === images.length - 1} onClick={() => updateImage(image.id, "down")} aria-label={`Mover foto ${index + 1} para depois`}>↓</button>
                  </div>
                  {!image.principal && <button type="button" className={galleryStyles.principal} disabled={busy} onClick={() => updateImage(image.id, "principal")}>Definir como principal</button>}
                </div>
              </li>
            ))}
            <li className={galleryStyles.uploadItem}>
              <label className={galleryStyles.upload}>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  disabled={busy}
                  onChange={(event) => {
                    addImages(Array.from(event.currentTarget.files ?? []));
                    event.currentTarget.value = "";
                  }}
                />
                <span className={galleryStyles.uploadIcon} aria-hidden="true">+</span>
                <span><strong>Adicionar imagens</strong><small>JPG, PNG ou WebP · até 10 MB por imagem</small></span>
              </label>
            </li>
          </ol>
          {images.length === 0 && <p className={galleryStyles.emptyText}>Nenhuma foto cadastrada para este imóvel.</p>}
        </>
      )}
      {busy && <p role="status" className={styles.fieldHint}>{progress || "Atualizando galeria…"}</p>}
      {feedback && <p role={feedback.error ? "alert" : "status"} className={feedback.error ? styles.error : styles.fieldHint}>{feedback.message}</p>}
    </section>
  );
}
