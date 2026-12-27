import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createClient } from '@libsql/client';
import { listings, seed } from '../../scripts/seed-properties.mjs';

test('homologation seed links two ordered photos per property without duplicates', async () => {
  const db = createClient({ url: 'file::memory:' });
  try {
    await db.executeMultiple(await readFile(new URL('../fixtures/imoveis.sql', import.meta.url), 'utf8'));
    for (const name of ['Apartamento', 'Casa', 'Cobertura', 'Sobrado', 'Studio']) {
      await db.execute({ sql: 'INSERT INTO tipos_imoveis(nome) VALUES (?)', args: [name] });
    }
    const prepared = listings.map(listing => ({
      listing,
      photos: [1, 2].map(order => ({ order, key: `test/${listing.slug}/${order}.webp` })),
    }));
    const uploaded = [];
    const upload = async photo => uploaded.push(photo.key);
    const silent = () => {};

    const first = await seed(db, upload, prepared, silent);
    assert.equal(first.length, listings.length);
    assert.equal(uploaded.length, listings.length * 2);
    assert.deepEqual(await seed(db, upload, prepared, silent), []);
    assert.equal(uploaded.length, listings.length * 2);

    const { rows } = await db.execute(`SELECT i.nome, i.ativo, COUNT(img.id) AS total,
      SUM(img.principal) AS principals, MIN(img.ordem) AS first_order, MAX(img.ordem) AS last_order
      FROM imoveis i JOIN imagens_imoveis img ON i.id = img.imovel_id GROUP BY i.id`);
    assert.equal(rows.length, listings.length);
    for (const row of rows) {
      assert.equal(row.ativo, 1);
      assert.equal(row.total, 2);
      assert.equal(row.principals, 1);
      assert.equal(row.first_order, 1);
      assert.equal(row.last_order, 2);
    }
  } finally {
    db.close();
  }
});
