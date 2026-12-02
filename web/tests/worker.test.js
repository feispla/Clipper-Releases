import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { rutaClipsPermitida, RUTAS_INT, SEGURIDAD } from '../worker/index.js';

function bindingEco(nombre, llamadas) {
  return {
    async fetch(req) {
      llamadas.push({ nombre, url: req.url, metodo: req.method, auth: req.headers.get('authorization'), cookie: req.headers.get('cookie'), cuerpo: req.body ? await req.text() : null });
      return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json', 'set-cookie': 'rt=secreto; Domain=.vants.cc' } });
    },
  };
}
const env = (llamadas) => ({
  INT: bindingEco('INT', llamadas),
  CLIPS: bindingEco('CLIPS', llamadas),
  ASSETS: { fetch: async () => new Response('<!doctype html><div id="root"></div>', { headers: { 'content-type': 'text/html' } }) },
});

test('rutas de clips: solo las previstas', () => {
  assert.equal(rutaClipsPermitida('GET', '/clips'), true);
  assert.equal(rutaClipsPermitida('PUT', '/clips'), true);
  assert.equal(rutaClipsPermitida('DELETE', '/clips/' + 'a'.repeat(32)), true);
  assert.equal(rutaClipsPermitida('PUT', '/clips/' + 'b'.repeat(32) + '/mini'), true);
  assert.equal(rutaClipsPermitida('DELETE', '/clips'), false);
  assert.equal(rutaClipsPermitida('GET', '/clips/../admin'), false);
  assert.ok(RUTAS_INT.has('POST /auth/email/start'));
  assert.ok(!RUTAS_INT.has('POST /clips'));
});

test('proxy a int.vants.cc: reenvía token y cuerpo, nunca Set-Cookie ni cookies', async () => {
  const llamadas = [];
  const r = await worker.fetch(new Request('https://clipper.vants.cc/api/int/auth/email/start', { method: 'POST', headers: { 'content-type': 'application/json', cookie: 'x=1', authorization: 'Bearer t' }, body: '{"email":"a@b.c"}' }), env(llamadas));
  assert.equal(r.status, 200);
  assert.equal(llamadas[0].url, 'https://int.vants.cc/auth/email/start');
  assert.equal(llamadas[0].cuerpo, '{"email":"a@b.c"}');
  assert.equal(llamadas[0].auth, 'Bearer t');
  assert.equal(llamadas[0].cookie, null);
  assert.equal(r.headers.get('set-cookie'), null);
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
});

test('proxy a clips.vants.cc con prefijo /v1 y query', async () => {
  const llamadas = [];
  await worker.fetch(new Request('https://clipper.vants.cc/api/clips/clips?titulo=Ace', { method: 'PUT', headers: { authorization: 'Bearer t' }, body: 'video' }), env(llamadas));
  assert.equal(llamadas[0].nombre, 'CLIPS');
  assert.equal(llamadas[0].url, 'https://clips.vants.cc/v1/clips?titulo=Ace');
  assert.equal(llamadas[0].cuerpo, 'video');
});

test('rutas no permitidas dan 404 sin llamar a nadie; la SPA lleva CSP', async () => {
  const llamadas = [];
  for (const [m, u] of [['POST', '/api/int/clips'], ['GET', '/api/int/control/estado'], ['GET', '/api/clips/archivo/x'], ['GET', '/api/otra']]) {
    const r = await worker.fetch(new Request('https://clipper.vants.cc' + u, { method: m }), env(llamadas));
    assert.equal(r.status, 404, u);
  }
  assert.equal(llamadas.length, 0);
  const pagina = await worker.fetch(new Request('https://clipper.vants.cc/mis-clips'), env(llamadas));
  assert.equal(pagina.headers.get('content-security-policy'), SEGURIDAD['content-security-policy']);
  assert.match(await pagina.text(), /id="root"/);
});
