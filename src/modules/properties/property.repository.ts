import "server-only";
import { getDb } from "@/lib/db";
import type { NewProperty, PropertyType } from "./property.types";

export async function findPropertyTypes(): Promise<PropertyType[]> {
  const { rows } = await getDb().execute("SELECT id, nome FROM tipos_imoveis ORDER BY nome");
  return rows.map((row) => ({ id: Number(row.id), nome: String(row.nome) }));
}

export async function insertProperty(property: NewProperty): Promise<string | null> {
  const { rows: [row] } = await getDb().execute({
    sql: `INSERT INTO imoveis (
      tipo_id, nome, descricao, cidade, bairro, rua, numero,
      metros_quadrados, vagas_garagem, quartos, andar, pavimentos, banheiros,
      tem_piscina, tem_churrasqueira, tem_quadra, tem_parquinho, permite_animais,
      valor_centavos, ativo
    )
    SELECT id, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    FROM tipos_imoveis WHERE id = ?
    RETURNING CAST(id AS TEXT) AS id`,
    args: [
      property.nome, property.descricao, property.cidade, property.bairro,
      property.rua, property.numero, property.metros_quadrados,
      property.vagas_garagem, property.quartos, property.andar, property.pavimentos,
      property.banheiros, Number(property.tem_piscina), Number(property.tem_churrasqueira),
      Number(property.tem_quadra), Number(property.tem_parquinho), Number(property.permite_animais),
      property.valor_centavos, Number(property.ativo), property.tipo_id,
    ],
  });

  return row ? String(row.id) : null;
}
