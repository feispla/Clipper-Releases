import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { guardarTrozos, juegoValido, servirVideo } from '../src/index.js';

function kvFalso() {
  const m = new Map();
  return {
    m,
    async put(k, v) { m.set(k, typeof v === 'string' ? v : new Uint8Array(v instanceof ArrayBuffer ? v : v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength))); },
    async get(k, o) { const v = m.get(k); if (v == null) return null; if (o && o.type === 'json') return JSON.parse(v); if (o && o.type === 'arrayBuffer') return v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength); return v; },
    async delete(k) { m.delete(k); },
  };
}
function dbFalsa() {
  const filas = [];
  return {
    filas,
    prepare(sql) {
      const st = { args: [], bind(...a) { st.args = a; return st; },
        async run() { if (/^INSERT/.test(sql)) { const [id, sub, nick, url, titulo, juego, publico, video] = st.args; filas.push({ id, auth0_sub: sub, nick, url, titulo, juego, publico, video, plataforma: 'subido', creado: new Date().toISOString(), miniatura: null }); } else if (/^DELETE/.test(sql)) { const i = filas.findIndex((f) => f.id === st.args[0]); if (i >= 0) filas.splice(i, 1); } else if (/^UPDATE/.test(sql)) { const f = filas.find((x) => x.id === st.args[1]); if (f) f.miniatura = st.args[0]; } return { meta: { changes: 1 } }; },
        async first() { if (/COUNT/.test(sql)) return { n: filas.filter((f) => f.auth0_sub === st.args[0]).length }; return filas.find((f) => f.id === st.args[0]) || null; },
        async all() { return { results: filas.filter((f) => f.auth0_sub === st.args[0]) }; } };
      return st;
    },
  };
}
const INT = { async fetch(req) { const a = req.headers.get('authorization'); return a === 'Bearer bueno' ? Response.json({ ok: true, sub: 'google|1', nick: 'FE1SS', owner: false }) : new Response('{}', { status: 401 }); } };
const env = () => ({ CLIPS_KV: kvFalso(), DB: dbFalsa(), INT });
const flujo = (bytes, tam = 7) => new ReadableStream({ start(c) { for (let i = 0; i < bytes.length; i += tam) c.enqueue(bytes.subarray(i, i + tam)); c.close(); } });

test('juegoValido normaliza alias y desconocidos', () => {
  assert.equal(juegoValido('Counter-Strike 2'), 'cs2');
  assert.equal(juegoValido('VALORANT'), 'valorant');
  assert.equal(juegoValido('minecraft'), 'otro');
});

test('guardarTrozos parte en trozos y respeta el máximo', async () => {
  const kv = kvFalso();
  const datos = new Uint8Array(50).map((_, i) => i);
  const r = await guardarTrozos(kv, 'x', flujo(datos), 1000);
  assert.deepEqual(r, { total: 50, partes: 1 });
  await assert.rejects(guardarTrozos(kv, 'y', flujo(new Uint8Array(20)), 10), /clip_demasiado_grande/);
});

test('subir, listar, servir con Range, miniatura y borrar', async () => {
  const e = env();
  const video = new Uint8Array(1000).map((_, i) => i % 251);
  const sinSesion = await worker.fetch(new Request('https://clips.vants.cc/v1/clips', { method: 'PUT', body: video }), e);
  assert.equal(sinSesion.status, 401);
  const r = await worker.fetch(new Request('https://clips.vants.cc/v1/clips?titulo=Ace%20en%20Haven&juego=VALORANT', { method: 'PUT', headers: { authorization: 'Bearer bueno', 'content-type': 'video/mp4' }, body: video }), e);
  const j = await r.json();
  assert.equal(r.status, 200, JSON.stringify(j));
  assert.match(j.video, /^https:\/\/clips\.vants\.cc\/v1\/archivo\/[a-f0-9]{32}$/);
  assert.equal(e.DB.filas[0].juego, 'valorant');
  assert.equal(e.DB.filas[0].titulo, 'Ace en Haven');
  // Mismo formato que vants-integraciones (para YouTube y la web)
  assert.equal(JSON.parse(e.CLIPS_KV.m.get('m:' + j.id)).partes, 1);
  const lista = await (await worker.fetch(new Request('https://clips.vants.cc/v1/clips', { headers: { authorization: 'Bearer bueno' } }), e)).json();
  assert.equal(lista.clips.length, 1);
  const parcial = await servirVideo(new Request('https://x', { headers: { range: 'bytes=10-19' } }), e, j.id);
  assert.equal(parcial.status, 206);
  assert.equal(parcial.headers.get('content-range'), 'bytes 10-19/1000');
  assert.deepEqual([...new Uint8Array(await parcial.arrayBuffer())], [...video.subarray(10, 20)]);
  const mini = await worker.fetch(new Request(`https://clips.vants.cc/v1/clips/${j.id}/mini`, { method: 'PUT', headers: { authorization: 'Bearer bueno' }, body: new Uint8Array([255, 216, 255]) }), e);
  assert.equal(mini.status, 200);
  assert.match(e.DB.filas[0].miniatura, /\/v1\/mini\//);
  const del = await worker.fetch(new Request(`https://clips.vants.cc/v1/clips/${j.id}`, { method: 'DELETE', headers: { authorization: 'Bearer bueno' } }), e);
  assert.equal(del.status, 200);
  assert.equal(e.DB.filas.length, 0);
  assert.equal(e.CLIPS_KV.m.size, 0);
});

test('rechaza formatos no admitidos y CORS solo para vants.cc y el launcher', async () => {
  const e = env();
  const r = await worker.fetch(new Request('https://clips.vants.cc/v1/clips?ext=exe', { method: 'PUT', headers: { authorization: 'Bearer bueno', 'content-type': 'application/octet-stream' }, body: new Uint8Array(3) }), e);
  assert.equal(r.status, 415);
  const pre = await worker.fetch(new Request('https://clips.vants.cc/v1/clips', { method: 'OPTIONS', headers: { origin: 'https://evil.example' } }), e);
  assert.equal(pre.headers.get('access-control-allow-origin'), 'https://vants.cc');
  const lan = await worker.fetch(new Request('https://clips.vants.cc/v1/clips', { method: 'OPTIONS', headers: { origin: 'file://' } }), e);
  assert.equal(lan.headers.get('access-control-allow-origin'), 'file://');
});

test('título con % suelto no rompe la subida y HEAD no devuelve cuerpo', async () => {
  const e = env();
  const r = await worker.fetch(new Request('https://clips.vants.cc/v1/clips', { method: 'PUT', headers: { authorization: 'Bearer bueno', 'content-type': 'video/mp4', 'x-clip-titulo': '100% clutch' }, body: new Uint8Array(30) }), e);
  const j = await r.json();
  assert.equal(r.status, 200, JSON.stringify(j));
  assert.equal(e.DB.filas[0].titulo, '100% clutch');
  const h = await servirVideo(new Request('https://x', { method: 'HEAD' }), e, j.id);
  assert.equal(h.status, 200);
  assert.equal(h.headers.get('content-length'), '30');
  assert.equal(h.body, null);
});
