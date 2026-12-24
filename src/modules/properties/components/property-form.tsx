"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ComponentPropsWithoutRef } from "react";
import { useRouter } from "next/navigation";
import styles from "@/styles/admin.module.css";
import Stepper from "@/components/ui/stepper";
import StatusMark, { type StatusMarkStatus } from "@/components/ui/status-mark";
import { useToast } from "@/components/ui/toast-provider";
import type { AdminProperty, PropertyImage, PropertyType } from "../property.types";
import { lookupCep, type PropertyAddress } from "../cep.service";
import PropertyIcon from "./property-icon";
import PropertyCard from "./property-card";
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

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function hasImagesHash() {
  return window.location.hash === "#imagens";
}

export default function PropertyForm({ types, property, initialImages }: {
  types: PropertyType[];
  property?: AdminProperty;
  initialImages?: PropertyImage[] | null;
}) {
  const router = useRouter();
  const notify = useToast();
  const [createdPropertyId, setCreatedPropertyId] = useState<string | null>(null);
  const propertyId = property?.id ?? createdPropertyId;
  const endpoint = propertyId ? `/api/admin/imoveis/${propertyId}` : "/api/admin/imoveis";
  const [preview, setPreview] = useState<FormData | null>(() => initialPreview(property));
  const [saveStatus, setSaveStatus] = useState<Exclude<StatusMarkStatus, "cancelled">>("pending");
  const pending = saveStatus !== "pending";
  const [images, setImages] = useState<PropertyImage[] | null>(initialImages ?? null);
  const [imagesPending, setImagesPending] = useState(false);
  const [selectedStep, setStep] = useState<number | null>(null);
  const hasImagesFragment = useSyncExternalStore(subscribeToHash, hasImagesHash, () => false);
  const step = selectedStep ?? (property && hasImagesFragment ? lastStep : 1);
  const [cep, setCep] = useState("");
  const [address, setAddress] = useState(() => initialAddress(property));
  const [searchingCep, setSearchingCep] = useState(false);
  const [cepFeedback, setCepFeedback] = useState<{ error: boolean; message: string } | null>(null);
  const cepRequest = useRef<AbortController | null>(null);
  const saveRequest = useRef<AbortController | null>(null);
  const saveFeedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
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
    saveRequest.current?.abort();
    if (saveFeedbackTimer.current !== null) clearTimeout(saveFeedbackTimer.current);
  }, []);

  const saveLabel = propertyId ? "Salvar alterações" : "Salvar e adicionar imagens";
  const saveLabels = {
    pending: saveLabel,
    running: "Salvando…",
    done: "Salvo com sucesso!",
    failed: "Falha ao salvar",
  };

  const value = (name: string) => String(preview?.get(name) ?? "");
  const propertyType = types.find((type) => String(type.id) === value("tipo_id"));
  const selectedAmenities = amenities.filter(({ name }) => preview?.has(name));
  const active = preview === null || preview.has("ativo");
  const photos = [...(images ?? [])].sort((a, b) => Number(b.principal) - Number(a.principal) || a.ordem - b.ordem)
    .map((image, index) => ({ src: image.url, alt: `Foto ${index + 1} de ${value("nome").trim() || "imóvel"}` }));
  function numericValue(name: string) {
    const raw = value(name);
    return raw && Number.isFinite(Number(raw)) ? Number(raw) : undefined;
  }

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
    setSaveStatus("pending");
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
    setSaveStatus("pending");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saveRequest.current || searchingCep || imagesPending) return;
    if (step < lastStep) {
      changeStep(step + 1);
      return;
    }
    if (!types.length || !validateThrough(lastStep)) return;
    const data = new FormData(event.currentTarget);
    const controller = new AbortController();
    saveRequest.current = controller;
    setSaveStatus("running");

    let createdId: string | undefined;
    let saved = false;

    try {
      const response = await fetch(endpoint, {
        method: propertyId ? "PUT" : "POST",
        body: data,
        signal: controller.signal,
      });
      const result: { id?: string; message?: string; error?: string } | null = await response.json().catch(() => null);
      if (controller.signal.aborted) return;

      if (!response.ok) {
        notify({ variant: "error", title: result?.error ?? "Não foi possível salvar o imóvel." });
        setSaveStatus("failed");
        return;
      }

      if (!propertyId) {
        if (!result?.id) throw new Error("Identificador do imóvel ausente.");
        createdId = result.id;
        setCreatedPropertyId(createdId);
        setImages([]);
      }

      notify({
        variant: "success",
        title: result?.message ?? (propertyId ? "Empreendimento atualizado com sucesso!" : "Empreendimento cadastrado com sucesso!"),
        description: createdId ? "Agora você pode adicionar fotos na galeria." : undefined,
      });
      setSaveStatus("done");
      saved = true;
    } catch {
      if (!controller.signal.aborted) {
        notify({ variant: "error", title: "Não foi possível concluir a solicitação. Verifique sua conexão." });
        setSaveStatus("failed");
      }
    } finally {
      if (!controller.signal.aborted) {
        saveFeedbackTimer.current = setTimeout(() => {
          saveRequest.current = null;
          saveFeedbackTimer.current = null;
          setSaveStatus("pending");

          if (createdId) {
            router.replace(`/admin/imoveis/${createdId}/editar#imagens`);
          } else if (saved) {
            router.refresh();
          }
        }, 1500);
      }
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
        if (saveRequest.current) return;
        setPreview(new FormData(event.currentTarget));
        setSaveStatus("pending");
      }}
      onReset={resetForm}
    >
      <fieldset className={styles.formColumn} disabled={pending} aria-busy={saveStatus === "running"}>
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
              content: propertyId ? (
                <PropertyImageGallery propertyId={propertyId} images={images} onImagesChange={setImages} onBusyChange={setImagesPending} />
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
                <button type="button" className={styles.secondaryButton} disabled={pending || imagesPending || step === 1} onClick={() => changeStep(step - 1)}>
                  <PropertyIcon name="chevron-left" /> Voltar
                </button>
                {step < lastStep ? (
                  <button type="submit" className={styles.primaryButton} disabled={!types.length || pending || searchingCep || imagesPending}>
                    Avançar <PropertyIcon name="chevron-right" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className={styles.primaryButton}
                    data-save-status={saveStatus}
                    data-save-label={saveLabel}
                    aria-label={saveLabels[saveStatus]}
                    disabled={!types.length || pending || searchingCep || imagesPending}
                  >
                    <StatusMark
                      status={saveStatus}
                      label={saveLabels[saveStatus]}
                      size={16}
                      fontSize={12}
                      doneColor="#b7f7cf"
                      errorColor="#ffd1d1"
                      strike={false}
                    />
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
      </fieldset>
      <span className={styles.saveAnnouncement} role="status">
        {saveStatus === "running" ? saveLabels.running : ""}
      </span>
      <aside className={styles.previewColumn} aria-labelledby="preview-title">
        <div className={styles.previewHeading}><h2 id="preview-title">Prévia do imóvel</h2><span>EM TEMPO REAL</span></div>
        <PropertyCard
          variant="preview"
          property={{
            name: value("nome").trim(),
            type: propertyType?.nome ?? "",
            neighborhood: address.bairro.trim(),
            city: address.cidade.trim(),
            photos,
            active,
            price: numericValue("valor"),
            bedrooms: numericValue("quartos"),
            area: numericValue("metros_quadrados"),
            parking: numericValue("vagas_garagem"),
            bathrooms: numericValue("banheiros"),
            description: value("descricao").trim(),
            features: selectedAmenities.map(({ label }) => label),
          }}
        />
      </aside>
    </form>
  );
}
