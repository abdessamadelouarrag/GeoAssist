import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import app from '../src/app.js';

const built = existsSync(new URL('../../frontend/dist/index.html', import.meta.url));

test('Le serveur distingue les routes React, les fichiers et l’API', async (t) => {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  const get = path => fetch(`http://127.0.0.1:${server.address().port}${path}`, {
    headers: { Accept: 'text/html' }
  });

  const health = await get('/api/health');
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'ok' });

  const missing = await get('/api/missing');
  assert.equal(missing.status, 404);
  assert.match(missing.headers.get('content-type'), /application\/json/);

  await t.test('Le frontend compilé accepte les liens directs', { skip: !built }, async () => {
    const index = await (await get('/')).text();
    assert.match(index, /id="root"/);
    assert.equal(await (await get('/signalements/123')).text(), index);
    assert.equal((await get('/assets/missing.js')).status, 404);
  });
});
