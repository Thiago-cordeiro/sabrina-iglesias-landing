import "server-only";
import { getDb } from "@/lib/db";
import type { Row } from "@libsql/client";
import type { PropertyImage } from "./property.types";

type StoredImage = Omit<PropertyImage, "url">;

const selectImages = `SELECT CAST(id AS TEXT) AS id, storage_key, ordem, principal
  FROM imagens_imoveis WHERE imovel_id = ? ORDER BY ordem, imagens_imoveis.id`;

function mapImage(row: Row): StoredImage {
  return {
    id: String(row.id),
    storage_key: String(row.storage_key),
    ordem: Number(row.ordem),
    principal: Number(row.principal) === 1,
  };
}

export async function findPropertyImages(propertyId: string): Promise<StoredImage[]> {
  const { rows } = await getDb().execute({ sql: selectImages, args: [propertyId] });
  return rows.map(mapImage);
}

export async function findImageByKey(storageKey: string) {
  const { rows: [row] } = await getDb().execute({
    sql: "SELECT id FROM imagens_imoveis WHERE storage_key = ?",
    args: [storageKey],
  });
  return Boolean(row);
}

export async function insertPropertyImage(propertyId: string, storageKey: string) {
  const { rows } = await getDb().execute({
    sql: `INSERT INTO imagens_imoveis (imovel_id, storage_key, ordem, principal)
      SELECT i.id, ?,
        COALESCE((SELECT MAX(ordem) FROM imagens_imoveis WHERE imovel_id = i.id), 0) + 1,
        NOT EXISTS (SELECT 1 FROM imagens_imoveis WHERE imovel_id = i.id AND principal = 1)
      FROM imoveis i WHERE i.id = ?
      RETURNING CAST(id AS TEXT) AS id`,
    args: [storageKey, propertyId],
  });
  return rows.length > 0;
}

export async function setPrincipalImage(propertyId: string, imageId: string) {
  const [, result] = await getDb().batch([
    {
      sql: `UPDATE imagens_imoveis SET principal = 0
        WHERE imovel_id = ? AND principal = 1 AND EXISTS (
          SELECT 1 FROM imagens_imoveis WHERE imovel_id = ? AND id = ?
        )`,
      args: [propertyId, propertyId, imageId],
    },
    {
      sql: "UPDATE imagens_imoveis SET principal = 1 WHERE imovel_id = ? AND id = ?",
      args: [propertyId, imageId],
    },
  ], "write");
  return result.rowsAffected > 0;
}

export async function movePropertyImage(propertyId: string, imageId: string, direction: "up" | "down") {
  const transaction = await getDb().transaction("write");
  try {
    const { rows } = await transaction.execute({ sql: selectImages, args: [propertyId] });
    const images = rows.map(mapImage);
    const index = images.findIndex((image) => image.id === imageId);
    if (index < 0) return false;

    const nextIndex = index + (direction === "up" ? -1 : 1);
    if (nextIndex < 0 || nextIndex >= images.length) return true;

    [images[index], images[nextIndex]] = [images[nextIndex], images[index]];
    await transaction.batch(images.map((image, position) => ({
      sql: "UPDATE imagens_imoveis SET ordem = ? WHERE imovel_id = ? AND id = ?",
      args: [position + 1, propertyId, image.id],
    })));
    await transaction.commit();
    return true;
  } finally {
    transaction.close();
  }
}

