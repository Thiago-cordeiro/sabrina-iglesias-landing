import "server-only";
import { findPropertyImages } from "./property-image.repository";
import { getImagePublicUrl } from "@/lib/r2";
import { getCurrentAdmin, requireAdmin } from "@/modules/auth/auth.service";
import { findProperties, findPropertyById, findPropertyTypes, insertProperty, updatePropertyById } from "./property.repository";
import type { NewProperty, PropertyFilters, PropertySummary, PublicProperty } from "./property.types";

export class PropertyError extends Error {
  constructor(message: string, public readonly status: 400 | 401 | 404 = 400) {
    super(message);
  }
}

function validateProperty(form: FormData): NewProperty {
  function text(name: string, label: string, max: number) {
    const value = form.get(name);
    if (typeof value !== "string" || !value.trim() || value.trim().length > max) {
      throw new PropertyError(`Informe ${label} corretamente (até ${max} caracteres).`);
    }
    return value.trim();
  }

  function optionalText(name: string, label: string, max: number) {
    const value = form.get(name);
    return value === null || (typeof value === "string" && !value.trim()) ? null : text(name, label, max);
  }

  function integer(name: string, label: string, min = 0) {
    const raw = text(name, label, 20);
    const value = Number(raw);
    if (!/^-?\d+$/.test(raw) || !Number.isSafeInteger(value) || value < min) {
      throw new PropertyError(`Informe ${label} com um número inteiro válido.`);
    }
    return value;
  }

  function optionalInteger(name: string, label: string, min = 0) {
    const value = form.get(name);
    return value === null || value === "" ? null : integer(name, label, min);
  }

  function checkbox(name: string) {
    const value = form.get(name);
    if (value === null || value === "0") return false;
    if (value === "1") return true;
    throw new PropertyError("Selecione uma opção válida para os diferenciais e a situação do imóvel.");
  }

  const rawArea = text("metros_quadrados", "a área", 20).replace(",", ".");
  const area = Number(rawArea);
  if (!/^\d+(?:\.\d+)?$/.test(rawArea) || !Number.isFinite(area) || area < 0.01 || area > 1000000) {
    throw new PropertyError("Informe uma área válida entre 0,01 e 1.000.000 m².");
  }

  const price = text("valor", "o valor", 20);
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(price)) {
    throw new PropertyError("Informe um valor válido em reais, com até duas casas decimais.");
  }
  const [reais, decimals = ""] = price.split(/[.,]/);
  const cents = Number(reais) * 100 + Number(decimals.padEnd(2, "0"));
  if (!Number.isSafeInteger(cents)) throw new PropertyError("O valor informado é muito alto.");

  return {
    tipo_id: integer("tipo_id", "o tipo de imóvel", 1),
    nome: text("nome", "o nome", 120),
    descricao: optionalText("descricao", "a descrição", 2000),
    cidade: text("cidade", "a cidade", 100),
    bairro: text("bairro", "o bairro", 100),
    rua: optionalText("rua", "a rua", 150),
    numero: optionalText("numero", "o número", 30),
    metros_quadrados: area,
    vagas_garagem: optionalInteger("vagas_garagem", "as vagas de garagem") ?? 0,
    quartos: optionalInteger("quartos", "os quartos") ?? 0,
    andar: optionalInteger("andar", "o andar", Number.MIN_SAFE_INTEGER),
    pavimentos: optionalInteger("pavimentos", "os pavimentos"),
    banheiros: optionalInteger("banheiros", "os banheiros") ?? 0,
    tem_piscina: checkbox("tem_piscina"),
    tem_churrasqueira: checkbox("tem_churrasqueira"),
    tem_quadra: checkbox("tem_quadra"),
    tem_parquinho: checkbox("tem_parquinho"),
    permite_animais: checkbox("permite_animais"),
    valor_centavos: cents,
    ativo: checkbox("ativo"),
  };
}

export async function listPropertyTypes() {
  await requireAdmin();
  return findPropertyTypes();
}

export function parsePropertyFilters(params: Record<string, string | string[] | undefined>): PropertyFilters {
  const { busca, tipo, situacao } = params;
  return {
    busca: typeof busca === "string" ? busca.trim().slice(0, 120) : "",
    tipo: typeof tipo === "string" && /^[1-9]\d{0,15}$/.test(tipo) && Number.isSafeInteger(Number(tipo)) ? tipo : "",
    situacao: situacao === "ativo" || situacao === "inativo" ? situacao : "",
  };
}

async function listPropertiesWithPhotos(filters: PropertyFilters): Promise<PropertySummary[]> {
  const properties = await findProperties(filters);
  return properties.map(({ imageKeys, ...property }) => ({
    ...property,
    photos: imageKeys.map((key, index) => ({ src: getImagePublicUrl(key), alt: `Foto ${index + 1} de ${property.nome}` })),
  }));
}

export async function listProperties(filters: PropertyFilters): Promise<PropertySummary[]> {
  await requireAdmin();
  return listPropertiesWithPhotos(filters);
}

export async function listPublicProperties(): Promise<PublicProperty[]> {
  const properties = await listPropertiesWithPhotos({ busca: "", tipo: "", situacao: "ativo" });
  return properties.map((property) => ({
    id: property.id,
    name: property.nome,
    type: property.tipo_nome,
    city: property.cidade,
    neighborhood: property.bairro,
    photos: property.photos,
    bedrooms: property.quartos,
    area: property.metros_quadrados,
    parking: property.vagas_garagem,
    bathrooms: property.banheiros,
    price: property.valor_centavos / 100,
    description: property.descricao ?? undefined,
    features: [
      ...(property.tem_piscina ? ["Piscina"] : []),
      ...(property.tem_churrasqueira ? ["Churrasqueira"] : []),
      ...(property.tem_quadra ? ["Quadra"] : []),
      ...(property.tem_parquinho ? ["Parquinho"] : []),
      ...(property.permite_animais ? ["Permite animais"] : []),
    ],
  }));
}

export async function getPublicProperty(id: string) {
  if (!isPropertyId(id)) return null;
  const property = await findPropertyById(id);
  if (!property?.ativo) return null;
  const [types, images] = await Promise.all([findPropertyTypes(), findPropertyImages(id)]);
  const photos = images.sort((a, b) => Number(b.principal) - Number(a.principal)).map((image, index) => ({
    src: getImagePublicUrl(image.storage_key),
    alt: `Foto ${index + 1} de ${property.nome}`,
  }));
  return { ...property, tipo_nome: types.find((type) => type.id === property.tipo_id)?.nome ?? "Imóvel", photos };
}

export async function getProperty(id: string) {
  await requireAdmin();
  return isPropertyId(id) ? findPropertyById(id) : null;
}

function isPropertyId(id: string) {
  return /^[1-9]\d{0,18}$/.test(id);
}

export async function createProperty(form: FormData) {
  if (!(await getCurrentAdmin())) throw new PropertyError("Não autenticado.", 401);

  const id = await insertProperty(validateProperty(form));
  if (id === null) throw new PropertyError("Selecione um tipo de imóvel válido.");
  return id;
}

export async function updateProperty(id: string, form: FormData) {
  if (!(await getCurrentAdmin())) throw new PropertyError("Não autenticado.", 401);
  if (!isPropertyId(id)) throw new PropertyError("Imóvel não encontrado.", 404);

  const updatedId = await updatePropertyById(id, validateProperty(form));
  if (updatedId !== null) return updatedId;
  if (!(await findPropertyById(id))) throw new PropertyError("Imóvel não encontrado.", 404);
  throw new PropertyError("Selecione um tipo de imóvel válido.");
}

