"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ComponentPropsWithoutRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import styles from "@/styles/admin.module.css";
import Stepper, { StepperCheck } from "@/components/ui/stepper";
import type { AdminProperty, PropertyImage, PropertyType } from "../property.types";
import { lookupCep, type PropertyAddress } from "../cep.service";
import PropertyIcon from "./property-icon";
import PropertyImageGallery from "./property-image-gallery";

const amenities = [
  { name: "tem_piscina", label: "Piscina" },
  { name: "tem_churrasqueira", label: "Churrasqueira" },
  { name: "tem_quadra", label: "Quadra" },
  { name: "tem_parquinho", label: "Parquinho" },
  { name: "permite_animais", label: "Permite animais" },
] as const;

const emptyAddress: PropertyAddress = { cidade: "", bairro: "", rua: "" };

function initialAddress(property?: AdminProperty): PropertyAddress {
  return property ? { cidade: property.cidade, bairro: property.bairro, rua: property.rua ?? "" } : emptyAddress;
}

function priceInReais(cents: number) {
  return `${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, "0")}`;
}

function initialPreview(property?: AdminProperty) {
  if (!property) return null;
  const data = new FormData();
  for (const [name, value] of Object.entries(property)) {
    if (value === true) data.set(name, "1");
    else if (typeof value === "string" || typeof value === "number") data.set(name, String(value));
  }
  data.set("valor", priceInReais(property.valor_centavos));
  return data;
}

function PropertyInput({ label, name, ...props }: ComponentPropsWithoutRef<"input"> & { label: string; name: string }) {
  return (
    <div className={styles.field}>
      <label htmlFor={name}>{label} {props.required && <span>*</span>}</label>
      <input id={name} name={name} {...props} />
    </div>
  );
}

const lastStep = 4;

export default function PropertyForm({ types, property, initialImages, startWithImages }: {
  types: PropertyType[];
  property?: AdminProperty;
  initialImages?: PropertyImage[] | null;
  startWithImages?: boolean;
}) {
  const router = useRouter();
  const endpoint = property ? `/api/admin/imoveis/${property.id}` : "/api/admin/imoveis";
  const [preview, setPreview] = useState<FormData | null>(() => initialPreview(property));
  const [pending, setPending] = useState(false);
  const [images, setImages] = useState<PropertyImage[] | null>(initialImages ?? null);
  const [imagesPending, setImagesPending] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; message: string } | null>(null);
  const [step, setStep] = useState(startWithImages ? lastStep : 1);
  const [cep, setCep] = useState("");
  const [address, setAddress] = useState(() => initialAddress(property));
  const [searchingCep, setSearchingCep] = useState(false);
  const [cepFeedback, setCepFeedback] = useState<{ error: boolean; message: string } | null>(null);
  const cepRequest = useRef<AbortController | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const invalidField = useRef<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null>(null);
  const previousStep = useRef(step);

  useLayoutEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    if (invalidField.current) {
      invalidField.current.reportValidity();
      invalidField.current = null;
    } else {
      formRef.current?.querySelector<HTMLElement>(`[data-form-step="${step}"]`)?.focus({ preventScroll: true });
      if (formRef.current && formRef.current.getBoundingClientRect().top < 0) {
        formRef.current.scrollIntoView({ block: "start" });
      }
    }
  }, [step]);

  useEffect(() => () => {
    cepRequest.current?.abort();
    cepRequest.current = null;
  }, []);

  const value = (name: string) => String(preview?.get(name) ?? "");
  const propertyType = types.find((type) => String(type.id) === value("tipo_id"));
  const selectedAmenities = amenities.filter(({ name }) => preview?.has(name));
  const active = preview === null || preview.has("ativo");
  const cover = images?.find((image) => image.principal) ?? images?.[0];

  function cancelCepLookup() {
    cepRequest.current?.abort();
    cepRequest.current = null;
    setSearchingCep(false);
  }

  async function handleCepChange(input: string) {
    const digits = input.replace(/\D/g, "").slice(0, 8);
    setCep(digits.replace(/^(\d{5})(\d)/, "$1-$2"));
    cancelCepLookup();
    setCepFeedback(null);
    if (digits.length !== 8) return;

    const controller = new AbortController();
    cepRequest.current = controller;
    setSearchingCep(true);

    try {
      const result = await lookupCep(digits, controller.signal);
      if (controller.signal.aborted) return;
      if (!result) {
        setCepFeedback({ error: true, message: "CEP não encontrado. Confira os dígitos ou preencha o endereço manualmente." });
        return;
      }
      setAddress(result);
      setCepFeedback({ error: false, message: "CEP encontrado. Confira o endereço e complete os campos faltantes." });
    } catch {
      if (!controller.signal.aborted) {
        setCepFeedback({ error: true, message: "Não foi possível consultar o CEP. Você pode informar o endereço manualmente." });
      }
    } finally {
      if (cepRequest.current === controller) {
        cepRequest.current = null;
        setSearchingCep(false);
      }
    }
  }

  function updateAddress(field: keyof PropertyAddress, value: string) {
    if (cepRequest.current) {
      cancelCepLookup();
      setCepFeedback(null);
    }
    setAddress((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    cancelCepLookup();
    setCep("");
    setAddress(initialAddress(property));
    setCepFeedback(null);
    setPreview(initialPreview(property));
    setFeedback(null);
    setStep(1);
  }

  function validateThrough(end: number) {
    const fields = formRef.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("[data-form-step] input, [data-form-step] select, [data-form-step] textarea");
    if (!fields) return false;
    for (const field of fields) {
      const fieldStep = Number(field.closest<HTMLElement>("[data-form-step]")?.dataset.formStep);
      if (fieldStep > end || !field.willValidate || field.validity.valid) continue;
      if (fieldStep === step) field.reportValidity();
      else {
        invalidField.current = field;
        setStep(fieldStep);
      }
      return false;
    }
    return true;
  }

  function changeStep(target: number) {
    if (pending || imagesPending || target === step) return;
    if (target > step && (searchingCep || !validateThrough(target - 1))) return;
    setStep(target);
    setFeedback(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || searchingCep || imagesPending) return;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const saveChanges = property && submitter instanceof HTMLButtonElement && submitter.value === "save";
    if (step < lastStep && !saveChanges) {
      changeStep(step + 1);
      return;
    }
    if (!types.length || !validateThrough(lastStep)) return;
    const data = new FormData(event.currentTarget);
    setFeedback(null);
    setPending(true);

    try {
      const response = await fetch(endpoint, { method: property ? "PUT" : "POST", body: data });
      if (!response.ok) {
        const result: { error?: string } = await response.json();
        setFeedback({ error: true, message: result.error ?? "Não foi possível salvar o imóvel." });
        return;
      }
      if (property) {
        router.replace("/admin/imoveis?salvo=editado");
      } else {
        const { id }: { id: string } = await response.json();
        router.replace(`/admin/imoveis/${id}/editar?salvo=criado#imagens`);
      }
      router.refresh();
    } catch {
      setFeedback({ error: true, message: "Não foi possível concluir a solicitação. Verifique sua conexão." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      ref={formRef}
      className={styles.editorGrid}
      method="post"
      action={endpoint}
      noValidate
      onSubmit={handleSubmit}
      onChange={(event) => {
        setPreview(new FormData(event.currentTarget));
        setFeedback(null);
      }}
      onReset={resetForm}
      aria-busy={pending}
    >
      <fieldset className={styles.formColumn} disabled={pending}>
        <Stepper
          current={step}
          onStepChange={changeStep}
          disabled={pending || imagesPending}
          steps={[
            {
              title: "Sobre o imóvel",
              content: (
                <section className={styles.panel} aria-labelledby="details-title">
                  <div className={styles.panelHeading}>
                    <div><h2 id="details-title">Sobre o imóvel</h2><p>Informações gerais do empreendimento.</p></div>
                  </div>
                  <div className={styles.fields}>
                    <PropertyInput label="Nome do imóvel" name="nome" required maxLength={120} placeholder="Ex.: Residencial Essência" defaultValue={property?.nome} />
                    <div className={styles.twoColumns}>
                      <div className={styles.field}>
                        <label htmlFor="tipo_id">Tipo de imóvel <span>*</span></label>
                        <select id="tipo_id" name="tipo_id" required defaultValue={property?.tipo_id ?? ""}>
                          <option value="" disabled>Selecione um tipo</option>
                          {types.map((type) => <option key={type.id} value={type.id}>{type.nome}</option>)}
                        </select>
                      </div>
                      <PropertyInput label="Valor (R$)" name="valor" type="number" required min="0" step="0.01" placeholder="0,00" defaultValue={property ? priceInReais(property.valor_centavos) : ""} />
                    </div>
                    <div className={styles.field}>
                      <label htmlFor="descricao">Descrição</label>
                      <textarea id="descricao" name="descricao" maxLength={2000} rows={4} placeholder="Conte o que torna este imóvel especial..." defaultValue={property?.descricao ?? ""} />
                      <span className={styles.fieldHint}>{value("descricao").length}/2.000 caracteres</span>
                    </div>
                    <label className={styles.checkbox}><input name="ativo" type="checkbox" value="1" defaultChecked={property?.ativo ?? true} /> Imóvel ativo</label>
                  </div>
                </section>
              ),
            },
            {
              title: "Localização",
              content: (
                <section className={styles.panel} aria-labelledby="location-title">
                  <div className={styles.panelHeading}>
                    <div><h2 id="location-title">Localização e detalhes</h2><p>O endereço e os espaços que fazem a diferença.</p></div>
                  </div>
                  <div className={styles.fields}>
                    <div className={styles.field}>
                      <label htmlFor="cep">CEP</label>
                      <input
                        id="cep"
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={9}
                        placeholder="00000-000"
                        value={cep}
                        onChange={(event) => void handleCepChange(event.target.value)}
                        onBlur={() => {
                          if (cep && cep.length < 9) {
                            setCepFeedback({ error: true, message: "Informe os 8 dígitos do CEP ou preencha o endereço manualmente." });
                          }
                        }}
                        aria-describedby="cep-feedback"
                      />
                      <span id="cep-feedback" role="status" className={cepFeedback?.error ? styles.fieldError : styles.fieldHint}>
                        {searchingCep ? "Buscando endereço…" : cepFeedback?.message ?? "Digite o CEP para preencher o endereço automaticamente."}
                      </span>
                    </div>
                    <div className={styles.twoColumns}>
                      <PropertyInput label="Cidade" name="cidade" required maxLength={100} placeholder="Ex.: São Paulo" value={address.cidade} onChange={(event) => updateAddress("cidade", event.target.value)} />
                      <PropertyInput label="Bairro" name="bairro" required maxLength={100} placeholder="Ex.: Vila Mariana" value={address.bairro} onChange={(event) => updateAddress("bairro", event.target.value)} />
                    </div>
                    <div className={styles.twoColumns}>
                      <PropertyInput label="Rua" name="rua" maxLength={150} placeholder="Ex.: Rua das Flores" value={address.rua} onChange={(event) => updateAddress("rua", event.target.value)} />
                      <PropertyInput label="Número" name="numero" maxLength={30} placeholder="Ex.: 125 ou S/N" defaultValue={property?.numero ?? ""} />
                    </div>
                    <div className={styles.threeColumns}>
                      <PropertyInput label="Quartos" name="quartos" type="number" min="0" step="1" defaultValue={property?.quartos ?? 0} />
                      <PropertyInput label="Banheiros" name="banheiros" type="number" min="0" step="1" defaultValue={property?.banheiros ?? 0} />
                      <PropertyInput label="Vagas" name="vagas_garagem" type="number" min="0" step="1" defaultValue={property?.vagas_garagem ?? 0} />
                      <PropertyInput label="Área (m²)" name="metros_quadrados" type="number" required min="0.01" max="1000000" step="any" placeholder="0,00" defaultValue={property?.metros_quadrados ?? ""} />
                      <PropertyInput label="Andar" name="andar" type="number" step="1" placeholder="Opcional" defaultValue={property?.andar ?? ""} />
                      <PropertyInput label="Pavimentos" name="pavimentos" type="number" min="0" step="1" placeholder="Opcional" defaultValue={property?.pavimentos ?? ""} />
                    </div>
                  </div>
                </section>
              ),
            },
            {
              title: "Diferenciais",
              content: (
                <section className={styles.panel} aria-labelledby="amenities-title">
                  <div className={styles.panelHeading}>
                    <div><h2 id="amenities-title">Diferenciais do imóvel</h2><p>Selecione as características disponíveis.</p></div>
                  </div>
                  <div className={styles.twoColumns}>
                    {amenities.map(({ name, label }) => (
                      <label key={name} className={styles.checkbox}><input type="checkbox" name={name} value="1" defaultChecked={property?.[name] ?? false} /> {label}</label>
                    ))}
                  </div>
                </section>
              ),
            },
            {
              title: "Imagens",
              content: property ? (
                <PropertyImageGallery propertyId={property.id} images={images} onImagesChange={setImages} onBusyChange={setImagesPending} />
              ) : (
                <section className={styles.panel} id="imagens" aria-labelledby="images-title">
                  <div className={styles.panelHeading}>
                    <div><h2 id="images-title">Imagens do imóvel</h2><p>Salve o empreendimento para adicionar as fotos à galeria.</p></div>
                  </div>
                </section>
              ),
            },
          ]}
          footer={(
            <>
              <div className={styles.stepperNavigation}>
                <button type="button" className={styles.secondaryButton} data-hidden={step === 1 || undefined} disabled={pending || imagesPending || step === 1} onClick={() => changeStep(step - 1)}>
                  <PropertyIcon name="chevron-left" /> Voltar
                </button>
                <button type="submit" className={property && step < lastStep ? styles.secondaryButton : styles.primaryButton} disabled={!types.length || pending || searchingCep || imagesPending}>
                  {step < lastStep ? "Continuar" : pending ? "Salvando…" : property ? "Salvar alterações" : "Salvar e adicionar imagens"}
                  {step < lastStep ? <PropertyIcon name="chevron-right" /> : <StepperCheck />}
                </button>
                {property && step < lastStep && (
                  <button type="submit" value="save" className={styles.primaryButton} disabled={!types.length || pending || searchingCep || imagesPending}>
                    {pending ? "Salvando…" : "Salvar alterações"} <StepperCheck />
                  </button>
                )}
              </div>
              <div className={styles.stepperMeta}>
                <span>* Campos obrigatórios</span>
                <button type="reset" disabled={pending || imagesPending}>{property ? "Restaurar formulário" : "Limpar formulário"}</button>
              </div>
            </>
          )}
        />
        {feedback && <div role={feedback.error ? "alert" : "status"} className={feedback.error ? styles.error : styles.success}>{feedback.message}</div>}
      </fieldset>
      <aside className={styles.previewColumn} aria-labelledby="preview-title">
        <div className={styles.previewHeading}><h2 id="preview-title">Prévia do imóvel</h2><span>EM TEMPO REAL</span></div>
        <article className={styles.previewCard}>
          <div className={styles.previewImage}>
            {cover ? <Image src={cover.url} alt="Imagem principal do imóvel" fill unoptimized /> : (
              <div className={styles.previewPlaceholder}><span>Imagem do imóvel<br />Nenhuma foto adicionada.</span></div>
            )}
            <span className={styles.previewStatus}>{active ? "Ativo" : "Inativo"}</span>
          </div>
          <div className={styles.previewBody}>
            <span className={styles.propertyType}>{propertyType?.nome ?? "Tipo de imóvel"}</span>
            <h3>{value("nome").trim() || "Nome do imóvel"}</h3>
            <p className={styles.previewLocation}><PropertyIcon name="location" />{[address.bairro.trim(), address.cidade.trim()].filter(Boolean).join(", ") || "Bairro, cidade"}</p>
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
