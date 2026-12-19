"use client";

import { useState, type FormEvent, type ComponentPropsWithoutRef } from "react";
import styles from "@/styles/admin.module.css";
import type { PropertyType } from "../property.types";
import PropertyIcon from "./property-icon";

const amenities = [
  { name: "tem_piscina", label: "Piscina" },
  { name: "tem_churrasqueira", label: "Churrasqueira" },
  { name: "tem_quadra", label: "Quadra" },
  { name: "tem_parquinho", label: "Parquinho" },
  { name: "permite_animais", label: "Permite animais" },
];

function PropertyInput({ label, name, ...props }: ComponentPropsWithoutRef<"input"> & { label: string; name: string }) {
  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label} {props.required && <span>*</span>}</label>
      <input id={name} name={name} {...props} />
    </div>
  );
}

export default function PropertyForm({ types }: { types: PropertyType[] }) {
  const [preview, setPreview] = useState<FormData | null>(null);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; message: string } | null>(null);

  const value = (name: string) => String(preview?.get(name) ?? "");
  const propertyType = types.find((type) => String(type.id) === value("tipo_id"));
  const selectedAmenities = amenities.filter(({ name }) => preview?.has(name));
  const active = preview === null || preview.has("ativo");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setFeedback(null);
    setPending(true);

    try {
      const response = await fetch("/api/admin/imoveis", { method: "POST", body: data });
      if (!response.ok) {
        const result: { error?: string } = await response.json();
        setFeedback({ error: true, message: result.error ?? "Não foi possível cadastrar o imóvel." });
        return;
      }
      form.reset();
      setFeedback({ error: false, message: "Imóvel cadastrado com sucesso!" });
    } catch {
      setFeedback({ error: true, message: "Não foi possível concluir a solicitação. Verifique sua conexão." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className={styles.editorGrid}
      method="post"
      action="/api/admin/imoveis"
      onSubmit={handleSubmit}
      onChange={(event) => {
        setPreview(new FormData(event.currentTarget));
        setFeedback(null);
      }}
      onReset={() => { setPreview(null); setFeedback(null); }}
      aria-busy={pending}
    >
      <fieldset className={styles.formColumn} disabled={pending}>
        <section className={styles.panel} aria-labelledby="details-title">
          <div className={styles.panelHeading}>
            <span className={styles.step}>01</span>
            <div><h2 id="details-title">Sobre o imóvel</h2><p>As informações que apresentam esse novo lar.</p></div>
          </div>
          <div className={styles.fields}>
            <PropertyInput label="Nome do imóvel" name="nome" required maxLength={120} placeholder="Ex.: Residencial Essência" />
            <div className={styles.twoColumns}>
              <div className={styles.field}>
                <label htmlFor="tipo_id">Tipo de imóvel <span>*</span></label>
                <select id="tipo_id" name="tipo_id" required defaultValue="">
                  <option value="" disabled>Selecione um tipo</option>
                  {types.map((type) => <option key={type.id} value={type.id}>{type.nome}</option>)}
                </select>
              </div>
              <PropertyInput label="Valor (R$)" name="valor" type="number" required min="0" step="0.01" placeholder="0,00" />
            </div>
            <div className={styles.field}>
              <label htmlFor="descricao">Descrição</label>
              <textarea id="descricao" name="descricao" maxLength={2000} rows={4} placeholder="Conte o que torna este imóvel especial..." />
              <span className={styles.fieldHint}>{value("descricao").length}/2.000 caracteres</span>
            </div>
            <label className={styles.checkbox}><input name="ativo" type="checkbox" value="1" defaultChecked /> Imóvel ativo</label>
          </div>
        </section>
        <section className={styles.panel} aria-labelledby="location-title">
          <div className={styles.panelHeading}>
            <span className={styles.step}>02</span>
            <div><h2 id="location-title">Localização e detalhes</h2><p>O endereço e os espaços que fazem a diferença.</p></div>
          </div>
          <div className={styles.fields}>
            <div className={styles.twoColumns}>
              <PropertyInput label="Cidade" name="cidade" required maxLength={100} placeholder="Ex.: São Paulo" />
              <PropertyInput label="Bairro" name="bairro" required maxLength={100} placeholder="Ex.: Vila Mariana" />
            </div>
            <div className={styles.twoColumns}>
              <PropertyInput label="Rua" name="rua" maxLength={150} placeholder="Ex.: Rua das Flores" />
              <PropertyInput label="Número" name="numero" maxLength={30} placeholder="Ex.: 125 ou S/N" />
            </div>
            <div className={styles.threeColumns}>
              <PropertyInput label="Quartos" name="quartos" type="number" min="0" step="1" defaultValue="0" />
              <PropertyInput label="Banheiros" name="banheiros" type="number" min="0" step="1" defaultValue="0" />
              <PropertyInput label="Vagas" name="vagas_garagem" type="number" min="0" step="1" defaultValue="0" />
              <PropertyInput label="Área (m²)" name="metros_quadrados" type="number" required min="0.01" max="1000000" step="0.01" placeholder="0,00" />
              <PropertyInput label="Andar" name="andar" type="number" step="1" placeholder="Opcional" />
              <PropertyInput label="Pavimentos" name="pavimentos" type="number" min="0" step="1" placeholder="Opcional" />
            </div>
          </div>
        </section>
        <section className={styles.panel} aria-labelledby="amenities-title">
          <div className={styles.panelHeading}>
            <span className={styles.step}>03</span>
            <div><h2 id="amenities-title">Diferenciais do imóvel</h2><p>Selecione as características disponíveis.</p></div>
          </div>
          <div className={styles.twoColumns}>
            {amenities.map(({ name, label }) => (
              <label key={name} className={styles.checkbox}><input type="checkbox" name={name} value="1" /> {label}</label>
            ))}
          </div>
        </section>
        <div className={styles.formActions}>
          <span>* Campos obrigatórios</span>
          <div>
            <button type="reset" className={styles.secondaryButton}>Limpar</button>
            <button type="submit" className={styles.primaryButton} disabled={!types.length || pending}>
              {pending ? "Salvando…" : "Salvar imóvel"} <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
        {feedback && <div role={feedback.error ? "alert" : "status"} className={feedback.error ? styles.error : styles.success}>{feedback.message}</div>}
      </fieldset>
      <aside className={styles.previewColumn} aria-labelledby="preview-title">
        <div className={styles.previewHeading}><h2 id="preview-title">Prévia do imóvel</h2><span>EM TEMPO REAL</span></div>
        <article className={styles.previewCard}>
          <div className={styles.previewImage}>
            <div className={styles.previewPlaceholder}><span>Imagem do imóvel<br />Disponível em breve.</span></div>
            <span className={styles.previewStatus}>{active ? "Ativo" : "Inativo"}</span>
          </div>
          <div className={styles.previewBody}>
            <span className={styles.propertyType}>{propertyType?.nome ?? "Tipo de imóvel"}</span>
            <h3>{value("nome").trim() || "Nome do imóvel"}</h3>
            <p className={styles.previewLocation}><PropertyIcon name="location" />{[value("bairro").trim(), value("cidade").trim()].filter(Boolean).join(", ") || "Bairro, cidade"}</p>
            {value("valor") && <p>{Number(value("valor")).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</p>}
            <ul className={styles.previewFacts}>
              <li><PropertyIcon name="bed" />{value("quartos") || "–"} quartos</li>
              <li><PropertyIcon name="area" />{value("metros_quadrados") ? Number(value("metros_quadrados")).toLocaleString("pt-BR") : "–"} m²</li>
              <li><PropertyIcon name="car" />{value("vagas_garagem") || "–"} vagas</li>
            </ul>
            {value("descricao").trim() && <p className={styles.previewDescription}>{value("descricao")}</p>}
            {selectedAmenities.length > 0 && <div className={styles.featureTags}>{selectedAmenities.map(({ name, label }) => <span key={name}>{label}</span>)}</div>}
          </div>
        </article>
      </aside>
    </form>
  );
}
