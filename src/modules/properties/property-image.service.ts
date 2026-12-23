import "server-only";
import { randomUUID } from "node:crypto";
import { getImagePublicUrl, uploadImage, deleteImage } from "@/lib/r2";
import { getCurrentAdmin, requireAdmin } from "@/modules/auth/auth.service";
import { findPropertyById } from "./property.repository";
import { findPropertyImages, findImageByKey, insertPropertyImage, movePropertyImage, setPrincipalImage } from "./property-image.repository";
import { PropertyError } from "./property.service";
import type { PropertyImage } from "./property.types";

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

async function requireImageProperty(propertyId: string) {
  if (!(await getCurrentAdmin())) throw new PropertyError("Não autenticado.", 401);
  if (!/^[1-9]\d{0,18}$/.test(propertyId) || !(await findPropertyById(propertyId))) {
    throw new PropertyError("Imóvel não encontrado.", 404);
  }
}

async function imagesWithUrls(propertyId: string): Promise<PropertyImage[]> {
  const images = await findPropertyImages(propertyId);
  return images.map((image) => ({ ...image, url: getImagePublicUrl(image.storage_key) }));
}

export async function listPropertyImages(propertyId: string) {
  await requireAdmin();
  return imagesWithUrls(propertyId);
}

export async function getPropertyImages(propertyId: string) {
  await requireImageProperty(propertyId);
  return imagesWithUrls(propertyId);
}

async function validateImage(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || !file.size || file.size > MAX_IMAGE_SIZE) {
    throw new PropertyError("Selecione uma imagem de até 10 MB.");
  }

  const body = Buffer.from(await file.arrayBuffer());
  if (file.type === "image/jpeg" && body.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    return { body, extension: "jpg", contentType: file.type };
  }
  if (file.type === "image/png" && body.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { body, extension: "png", contentType: file.type };
  }
  if (file.type === "image/webp" && body.toString("ascii", 0, 4) === "RIFF" && body.toString("ascii", 8, 12) === "WEBP") {
    return { body, extension: "webp", contentType: file.type };
  }
  throw new PropertyError("Envie uma imagem válida no formato JPG, PNG ou WebP.");
}

export async function addPropertyImage(propertyId: string, file: FormDataEntryValue | null) {
  await requireImageProperty(propertyId);
  const { body, extension, contentType } = await validateImage(file);
  const key = `imoveis/${propertyId}/${randomUUID()}.${extension}`;
  getImagePublicUrl(key);

  try {
    await uploadImage(key, body, contentType);
    if (!(await insertPropertyImage(propertyId, key))) throw new PropertyError("Imóvel não encontrado.", 404);
  } catch (error) {
    // A lost database response may still mean the insert committed; never delete a linked object.
    const linked = await findImageByKey(key).catch(() => null);
    if (linked) return imagesWithUrls(propertyId);
    if (linked === false) await deleteImage(key).catch(() => console.error("Falha ao limpar imagem do R2", key));
    throw error;
  }
  return imagesWithUrls(propertyId);
}

export async function updatePropertyImage(propertyId: string, imageId: unknown, action: unknown) {
  await requireImageProperty(propertyId);
  if (typeof imageId !== "string" || !/^[1-9]\d{0,18}$/.test(imageId)) {
    throw new PropertyError("Imagem não encontrada.", 404);
  }
  if (action !== "principal" && action !== "up" && action !== "down") {
    throw new PropertyError("Selecione uma ação válida para a imagem.");
  }

  const updated = action === "principal"
    ? await setPrincipalImage(propertyId, imageId)
    : await movePropertyImage(propertyId, imageId, action);
  if (!updated) throw new PropertyError("Imagem não encontrada.", 404);
  return imagesWithUrls(propertyId);
}
