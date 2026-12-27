import "server-only";
import { getDb } from "@/lib/db";
import type { Row } from "@libsql/client";
import type { AdminProperty, NewProperty, PropertyFilters, PropertySummary, PropertyType } from "./property.types";

export async function findPropertyTypes(): Promise<PropertyType[]> {
  const { rows } = await getDb().execute("SELECT id, nome FROM tipos_imoveis ORDER BY nome");
  return rows.map((row) => ({ id: Number(row.id), nome: String(row.nome) }));
}

type StoredPropertySummary = Omit<PropertySummary, "photos"> & { imageKeys: string[] };

function mapSummary(row: Row): StoredPropertySummary {
  return {
    id: String(row.id),
    tipo_id: Number(row.tipo_id),
    tipo_nome: String(row.tipo_nome),
    nome: String(row.nome),
    descricao: row.descricao === null ? null : String(row.descricao),
    cidade: String(row.cidade),
    bairro: String(row.bairro),
    metros_quadrados: Number(row.metros_quadrados),
    vagas_garagem: Number(row.vagas_garagem),
    quartos: Number(row.quartos),
    banheiros: Number(row.banheiros),
    valor_centavos: Number(row.valor_centavos),
    ativo: Number(row.ativo) === 1,
    tem_piscina: Number(row.tem_piscina) === 1,
    tem_churrasqueira: Number(row.tem_churrasqueira) === 1,
    tem_quadra: Number(row.tem_quadra) === 1,
    tem_parquinho: Number(row.tem_parquinho) === 1,
    permite_animais: Number(row.permite_animais) === 1,
    imageKeys: [],
  };
}

export async function findProperties(filters: PropertyFilters): Promise<StoredPropertySummary[]> {
  const { rows } = await getDb().execute({
    sql: `SELECT CAST(i.id AS TEXT) AS id, i.tipo_id, t.nome AS tipo_nome, i.nome, i.descricao,
      i.cidade, i.bairro, i.metros_quadrados, i.vagas_garagem, i.quartos,
      i.banheiros, i.valor_centavos, i.ativo, i.tem_piscina, i.tem_churrasqueira,
      i.tem_quadra, i.tem_parquinho, i.permite_animais, img.storage_key AS image_key
      FROM imoveis i JOIN tipos_imoveis t ON t.id = i.tipo_id
      LEFT JOIN imagens_imoveis img ON img.imovel_id = i.id
      WHERE (? = '' OR instr(lower(i.nome || ' ' || i.cidade || ' ' || i.bairro), lower(?)) > 0)
        AND (? = '' OR i.tipo_id = ?)
        AND (? IS NULL OR i.ativo = ?)
      ORDER BY i.atualizado_em DESC, i.id DESC, img.principal DESC, img.ordem, img.id`,
    args: [
      filters.busca, filters.busca, filters.tipo, filters.tipo,
      filters.situacao === "" ? null : Number(filters.situacao === "ativo"),
      filters.situacao === "" ? null : Number(filters.situacao === "ativo"),
    ],
  });
  const properties = new Map<string, StoredPropertySummary>();
  for (const row of rows) {
    const id = String(row.id);
    let property = properties.get(id);
    if (!property) {
      property = mapSummary(row);
      properties.set(id, property);
    }
    if (typeof row.image_key === "string") property.imageKeys.push(row.image_key);
  }
  return [...properties.values()];
}

export async function findPropertyById(id: string): Promise<AdminProperty | null> {
  const { rows: [row] } = await getDb().execute({
    sql: "SELECT *, CAST(id AS TEXT) AS id_text FROM imoveis WHERE id = ?",
    args: [id],
  });
  if (!row) return null;

  return {
    id: String(row.id_text),
    tipo_id: Number(row.tipo_id),
    nome: String(row.nome),
    descricao: row.descricao === null ? null : String(row.descricao),
    cidade: String(row.cidade),
    bairro: String(row.bairro),
    rua: row.rua === null ? null : String(row.rua),
    numero: row.numero === null ? null : String(row.numero),
    metros_quadrados: Number(row.metros_quadrados),
    vagas_garagem: Number(row.vagas_garagem),
    quartos: Number(row.quartos),
    andar: row.andar === null ? null : Number(row.andar),
    pavimentos: row.pavimentos === null ? null : Number(row.pavimentos),
    banheiros: Number(row.banheiros),
    tem_piscina: Number(row.tem_piscina) === 1,
    tem_churrasqueira: Number(row.tem_churrasqueira) === 1,
    tem_quadra: Number(row.tem_quadra) === 1,
    tem_parquinho: Number(row.tem_parquinho) === 1,
    permite_animais: Number(row.permite_animais) === 1,
    valor_centavos: Number(row.valor_centavos),
    ativo: Number(row.ativo) === 1,
  };
}

function propertyValues(property: NewProperty) {
  return [
    property.nome, property.descricao, property.cidade, property.bairro,
    property.rua, property.numero, property.metros_quadrados,
    property.vagas_garagem, property.quartos, property.andar, property.pavimentos,
    property.banheiros, Number(property.tem_piscina), Number(property.tem_churrasqueira),
    Number(property.tem_quadra), Number(property.tem_parquinho), Number(property.permite_animais),
    property.valor_centavos, Number(property.ativo),
  ];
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
    args: [...propertyValues(property), property.tipo_id],
  });

  return row ? String(row.id) : null;
}

export async function updatePropertyById(id: string, property: NewProperty): Promise<string | null> {
  const { rows: [row] } = await getDb().execute({
    sql: `UPDATE imoveis SET
      nome = ?, descricao = ?, cidade = ?, bairro = ?, rua = ?, numero = ?,
      metros_quadrados = ?, vagas_garagem = ?, quartos = ?, andar = ?, pavimentos = ?, banheiros = ?,
      tem_piscina = ?, tem_churrasqueira = ?, tem_quadra = ?, tem_parquinho = ?, permite_animais = ?,
      valor_centavos = ?, ativo = ?, tipo_id = ?, atualizado_em = CURRENT_TIMESTAMP
      WHERE id = ? AND EXISTS (SELECT 1 FROM tipos_imoveis WHERE id = ?)
      RETURNING CAST(id AS TEXT) AS id`,
    args: [...propertyValues(property), property.tipo_id, id, property.tipo_id],
  });
  return row ? String(row.id) : null;
}
