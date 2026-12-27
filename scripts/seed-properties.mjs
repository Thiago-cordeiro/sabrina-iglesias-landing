import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { createDatabaseClient } from '../src/lib/database.mjs';
import { loadEnvironment } from './environment.mjs';

// Fictional listings for homologation only. Images are synthetic architectural photos.
const listings = [
  { slug: 'aurora', name: 'Aurora do Cabral', types: ['Apartamento'], city: 'Curitiba', neighborhood: 'Cabral', area: 112, bedrooms: 3, bathrooms: 3, parking: 2, floor: 8, price: 989000, pool: 1, barbecue: 1, playground: 1, pets: 1, description: 'Apartamento com living integrado, varanda e ambientes iluminados. Condomínio com espaços de lazer e garagem para dois veículos.' },
  { slug: 'bosque', name: 'Casa Bosque de Cedro', types: ['Casa', 'Sobrado'], city: 'Colombo', neighborhood: 'Santa Cândida de Colombo', area: 178, bedrooms: 3, bathrooms: 3, parking: 2, stories: 2, price: 875000, barbecue: 1, pets: 1, description: 'Casa contemporânea de dois pavimentos com jardim privativo, área gourmet e integração entre sala e cozinha.' },
  { slug: 'alameda', name: 'Alameda das Araucárias', types: ['Apartamento'], city: 'Curitiba', neighborhood: 'Ahú', area: 86, bedrooms: 2, bathrooms: 2, parking: 1, floor: 3, price: 645000, barbecue: 1, playground: 1, pets: 1, description: 'Apartamento com varanda, dois dormitórios e planta funcional em condomínio arborizado.' },
  { slug: 'horizonte', name: 'Horizonte Alto Batel', types: ['Cobertura', 'Apartamento'], city: 'Curitiba', neighborhood: 'Batel', area: 245, bedrooms: 4, bathrooms: 5, parking: 3, floor: 15, price: 2950000, pool: 1, barbecue: 1, pets: 1, description: 'Cobertura com amplas áreas sociais, terraço privativo, piscina e vista panorâmica da cidade.' },
  { slug: 'jardins', name: 'Jardins de Âmbar', types: ['Sobrado', 'Casa'], city: 'São José dos Pinhais', neighborhood: 'Cidade Jardim', area: 134, bedrooms: 3, bathrooms: 3, parking: 2, stories: 2, price: 729000, barbecue: 1, playground: 1, pets: 1, description: 'Sobrado em condomínio com sala e cozinha integradas, três dormitórios e pátio privativo.' },
  { slug: 'nexo', name: 'Nexo Urban Residence', types: ['Studio', 'Estúdio', 'Kitnet', 'Apartamento'], city: 'Curitiba', neighborhood: 'Centro', area: 34, bedrooms: 1, bathrooms: 1, parking: 0, floor: 6, price: 289000, barbecue: 1, pets: 1, description: 'Studio compacto com cozinha planejada, boa iluminação natural e espaços integrados.' },
];

const assetDir = fileURLToPath(new URL('./seed-assets/', import.meta.url));
const normalize = (value) => String(value).normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();

async function loadPhotos(listing) {
  const photos = [];
  for (let order = 1; order <= 2; order++) {
    const body = await readFile(resolve(assetDir, `${listing.slug}-${order}.webp`));
    if (!body.length || body.length > 10 * 1024 * 1024 || body.toString('ascii', 0, 4) !== 'RIFF' || body.toString('ascii', 8, 12) !== 'WEBP') {
      throw new Error(`Imagem inválida: ${listing.slug}-${order}.webp`);
    }
    const hash = createHash('sha256').update(body).digest('hex').slice(0, 16);
    photos.push({ body, order, key: `imoveis/homologacao-v1/${listing.slug}/${order}-${hash}.webp` });
  }
  return photos;
}

async function seed(db, upload, prepared, log = console.log) {
  const { rows: types } = await db.execute('SELECT id, nome FROM tipos_imoveis');
  const plan = prepared.map(({ listing, photos }) => {
    const type = listing.types.map(normalize).map((name) => types.find((item) => normalize(item.nome) === name)).find(Boolean);
    if (!type) throw new Error(`Tipo não encontrado para ${listing.name}: ${listing.types.join(', ')}`);
    return { listing, photos, typeId: type.id };
  });
  const results = [];
  for (const { listing: p, photos, typeId } of plan) {
    const match = { sql: 'SELECT id FROM imoveis WHERE nome = ? AND cidade = ?', args: [p.name, p.city] };
    if ((await db.execute(match)).rows.length) {
      log(`Ignorado (já cadastrado): ${p.name}`);
      continue;
    }
    // Upload before the short DB transaction. Content-hashed keys make retries safe.
    for (const photo of photos) await upload(photo);
    const tx = await db.transaction('write');
    let id;
    try {
      if ((await tx.execute(match)).rows.length) {
        await tx.rollback();
        continue;
      }
      const { rows: [row] } = await tx.execute({
        sql: `INSERT INTO imoveis (tipo_id, nome, descricao, cidade, bairro, metros_quadrados, vagas_garagem, quartos, andar, pavimentos, banheiros, tem_piscina, tem_churrasqueira, tem_quadra, tem_parquinho, permite_animais, valor_centavos, ativo)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1) RETURNING CAST(id AS TEXT) AS id`,
        args: [typeId, p.name, p.description, p.city, p.neighborhood, p.area, p.parking, p.bedrooms, p.floor ?? null, p.stories ?? null, p.bathrooms, p.pool ?? 0, p.barbecue ?? 0, p.court ?? 0, p.playground ?? 0, p.pets ?? 0, p.price * 100],
      });
      id = String(row.id);
      await tx.batch(photos.map(({ key, order }) => ({
        sql: 'INSERT INTO imagens_imoveis (imovel_id, storage_key, ordem, principal) VALUES (?, ?, ?, ?)',
        args: [id, key, order, Number(order === 1)],
      })));
      await tx.commit();
    } finally {
      tx.close();
    }
    log(`Cadastrado: ${p.name} (ID ${id}, ${photos.length} imagens)`);
    results.push({ id, name: p.name, images: photos.map(({ key }) => key) });
  }
  return results;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length !== 1 || !['--dry-run', '--apply'].includes(args[0])) throw new Error('Use --dry-run para revisar ou --apply para cadastrar no ambiente configurado.');
  const prepared = await Promise.all(listings.map(async (listing) => ({ listing, photos: await loadPhotos(listing) })));
  if (args[0] === '--dry-run') {
    for (const { listing, photos } of prepared) console.log(`${listing.name} | ${listing.city} | R$ ${listing.price} | ${photos.length} fotos`);
    return;
  }
  loadEnvironment();
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL, R2_ENDPOINT } = process.env;
  if (![R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_PUBLIC_URL].every(Boolean)) throw new Error('Configure o R2 no .env.');
  if (new URL(R2_PUBLIC_URL).protocol !== 'https:') throw new Error('R2_PUBLIC_URL precisa usar HTTPS.');
  const db = createDatabaseClient();
  const r2 = new S3Client({ region: 'auto', endpoint: R2_ENDPOINT || `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, forcePathStyle: true, credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY }, requestChecksumCalculation: 'WHEN_REQUIRED', responseChecksumValidation: 'WHEN_REQUIRED' });
  try {
    const results = await seed(db, ({ key, body }) => r2.send(new PutObjectCommand({ Bucket: R2_BUCKET_NAME, Key: key, Body: body, ContentType: 'image/webp' })), prepared);
    console.log(`${results.length} novos imóveis cadastrados.`);
  } finally { db.close(); r2.destroy(); }
}

export { listings, loadPhotos, seed };
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    // Do not print provider responses, URLs, or credentials.
    console.error('Carga interrompida:', error.code ?? error.cause?.code ?? error.name, error.message?.startsWith('Tipo não encontrado') ? error.message : 'Verifique conectividade, tipos cadastrados, imagens e configuração.');
    process.exitCode = 1;
  });
}
