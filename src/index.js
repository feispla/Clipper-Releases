// VANTS Clipper Cloud · clips.vants.cc
// Almacenamiento de clips de VANTS (launcher VANTS PC, Clipper y web) en Cloudflare.
//
// - Vídeo en Workers KV (CLIPS_KV) en trozos de 20 MB: v:<id>:<n>, metadatos m:<id>, miniatura t:<id>.
//   Mismo formato que vants-integraciones, así que web, YouTube y "Mis clips" ven estos clips sin cambios.
// - Índice en D1 (vants-db · integ_clips, plataforma = 'subido').
// - Identidad: el token VANTS se valida en vants-integraciones por Service Binding (INT → http://interno/quien).
// Cuando R2 se active en la cuenta, basta con cambiar guardarTrozos/leerRango a un bucket.

const TROZO = 20 * 1024 * 1024;
const MAX_CLIP = 95 * 1024 * 1024; // límite de cuerpo de petición de Workers: 100 MB
const MAX_MINI = 400_000;
const SUBIDAS_DIA = 30;
const EXT_MIME = { mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mkv: 'video/x-matroska' };
const JUEGOS = ['valorant', 'cs2', 'fortnite', 'lol', 'warzone', 'fc27', 'freefire', 'wildrift', 'mlbb', 'otro'];

export const BASE = 'https://clips.vants.cc';

export const uid = () => crypto.randomUUID().replace(/-/g, '');
export const txt = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
export const juegoValido = (v) => {
  const j = String(v || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const alias = { counterstrike2: 'cs2', leagueoflegends: 'lol', eafc27: 'fc27', fc: 'fc27', callofduty: 'warzone' };
  const k = alias[j] || j;
  return JUEGOS.includes(k) ? k : 'otro';
};

function cors(req) {
  const o = req.headers.get('origin') || '';
  const permitido = /^https:\/\/((www|int|clips)\.)?vants\.cc$/.test(o) || o === 'null' || o.startsWith('file://') ? o || '*' : 'https://vants.cc';
  return {
    'access-control-allow-origin': permitido,
    'access-control-allow-methods': 'GET, PUT, POST, DELETE, OPTIONS',
    'access-control-allow-headers': 'authorization, content-type, range, x-clip-titulo, x-clip-juego, x-clip-publico, x-clip-dur',
    'access-control-expose-headers': 'content-range, content-length, accept-ranges',
    vary: 'origin',
  };
}

const decodificar = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } });

/** Identidad del token VANTS (vía vants-integraciones). */
export async function quien(req, env) {
  const a = req.headers.get('authorization') || '';
  if (!a.startsWith('Bearer ') || !env.INT) return null;
  const r = await env.INT.fetch(new Request('http://interno/quien', { headers: { authorization: a } }));
  if (!r.ok) return null;
  const j = await r.json().catch(() => null);
  return j && j.ok && j.sub ? j : null;
}

/** Lee un ReadableStream y lo guarda en KV en trozos de 20 MB. Devuelve { total, partes }. */
export async function guardarTrozos(kv, id, stream, max = MAX_CLIP) {
  const lector = stream.getReader();
  let partes = 0, total = 0, llenos = 0;
  let trozo = new Uint8Array(TROZO);
  for (;;) {
    const { done, value } = await lector.read();
    if (done) break;
    let off = 0;
    total += value.length;
    if (total > max) {
      await lector.cancel().catch(() => {});
      for (let i = 0; i < partes; i++) await kv.delete('v:' + id + ':' + i);
      throw new Error('clip_demasiado_grande');
    }
    while (off < value.length) {
      const n = Math.min(value.length - off, trozo.length - llenos);
      trozo.set(value.subarray(off, off + n), llenos);
      llenos += n; off += n;
      if (llenos === trozo.length) {
        await kv.put('v:' + id + ':' + partes++, trozo);
        llenos = 0;
        trozo = new Uint8Array(TROZO);
      }
    }
  }
  if (llenos) await kv.put('v:' + id + ':' + partes++, trozo.subarray(0, llenos));
  return { total, partes };
}

/** Respuesta con soporte de Range a partir de los trozos de KV. */
export async function servirVideo(req, env, id) {
  const meta = await env.CLIPS_KV.get('m:' + id, { type: 'json', cacheTtl: 3600 });
  if (!meta) return new Response('no encontrado', { status: 404 });
  const total = meta.size;
  let ini = 0, fin = total - 1, parcial = false;
  const rg = (req.headers.get('range') || '').match(/^bytes=(\d*)-(\d*)$/);
  if (rg) {
    parcial = true;
    if (rg[1] === '' && rg[2] !== '') ini = Math.max(0, total - Number(rg[2]));
    else { ini = Number(rg[1] || 0); if (rg[2] !== '') fin = Math.min(total - 1, Number(rg[2])); }
    if (ini > fin || ini >= total) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${total}` } });
  }
  const cab = {
    'content-type': meta.mime || 'video/mp4', 'accept-ranges': 'bytes', 'content-length': String(fin - ini + 1),
    'cache-control': 'public, max-age=604800, immutable', 'x-content-type-options': 'nosniff',
  };
  if (parcial) cab['content-range'] = `bytes ${ini}-${fin}/${total}`;
  if (req.method === 'HEAD') return new Response(null, { status: parcial ? 206 : 200, headers: cab });
  const primera = Math.floor(ini / TROZO), ultima = Math.floor(fin / TROZO);
  const { readable, writable } = new TransformStream();
  (async () => {
    const w = writable.getWriter();
    try {
      for (let i = primera; i <= ultima; i++) {
        const b = await env.CLIPS_KV.get('v:' + id + ':' + i, { type: 'arrayBuffer', cacheTtl: 3600 });
        if (!b) break;
        const desde = i === primera ? ini - i * TROZO : 0;
        const hasta = i === ultima ? fin - i * TROZO + 1 : b.byteLength;
        await w.write(new Uint8Array(b, desde, hasta - desde));
      }
    } finally { await w.close().catch(() => {}); }
  })();
  return new Response(readable, { status: parcial ? 206 : 200, headers: cab });
}

async function borrarClip(env, id, partes) {
  for (let i = 0; i < (partes || 0); i++) await env.CLIPS_KV.delete('v:' + id + ':' + i);
  await env.CLIPS_KV.delete('m:' + id);
  await env.CLIPS_KV.delete('t:' + id);
  await env.DB.prepare('DELETE FROM integ_clips WHERE id = ?').bind(id).run();
}

export async function rutas(req, env, url) {
  const p = url.pathname.replace(/\/+$/, '') || '/';
  const m = req.method;

  if (p === '/' || p === '/salud') {
    return json({ ok: true, servicio: 'vants-clipper-cloud', almacenamiento: 'kv', kv: !!env.CLIPS_KV, db: !!env.DB, identidad: !!env.INT, max_mb: Math.floor(MAX_CLIP / 1048576) });
  }

  const mArch = p.match(/^\/v1\/archivo\/([a-f0-9]{32})$/);
  if (mArch && (m === 'GET' || m === 'HEAD')) return servirVideo(req, env, mArch[1]);

  const mMini = p.match(/^\/v1\/mini\/([a-f0-9]{32})$/);
  if (mMini && m === 'GET') {
    const t = await env.CLIPS_KV.get('t:' + mMini[1], { type: 'arrayBuffer', cacheTtl: 86400 });
    return t ? new Response(t, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=604800, immutable' } }) : new Response('no encontrado', { status: 404 });
  }

  // A partir de aquí, todo requiere sesión VANTS.
  const yo = await quien(req, env);
  if (!yo) return json({ ok: false, error: 'sin_sesion' }, 401);

  // Subir un clip: cuerpo = el vídeo tal cual (sin multipart, por streaming).
  if (p === '/v1/clips' && (m === 'PUT' || m === 'POST')) {
    const ct = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const ext = Object.keys(EXT_MIME).find((e) => EXT_MIME[e] === ct) || String(url.searchParams.get('ext') || 'mp4').toLowerCase();
    if (!EXT_MIME[ext]) return json({ ok: false, error: 'formato_no_admitido' }, 415);
    const len = Number(req.headers.get('content-length') || 0);
    if (len > MAX_CLIP) return json({ ok: false, error: 'clip_demasiado_grande', max_mb: Math.floor(MAX_CLIP / 1048576) }, 413);
    if (!req.body) return json({ ok: false, error: 'falta_video' }, 400);
    if (!yo.owner) {
      const hoy = await env.DB.prepare("SELECT COUNT(*) n FROM integ_clips WHERE auth0_sub = ? AND plataforma = 'subido' AND creado > datetime('now', '-1 day')").bind(yo.sub).first();
      if (hoy && hoy.n >= SUBIDAS_DIA) return json({ ok: false, error: 'demasiadas_subidas', limite: SUBIDAS_DIA }, 429);
    }
    const id = uid();
    let r;
    try { r = await guardarTrozos(env.CLIPS_KV, id, req.body); }
    catch (e) { return json({ ok: false, error: String(e.message || e) }, /grande/.test(String(e.message)) ? 413 : 400); }
    if (!r.total) return json({ ok: false, error: 'falta_video' }, 400);
    const q = (k, h) => url.searchParams.get(k) ?? req.headers.get(h);
    const dur = Math.max(0, Math.min(3600, parseInt(q('dur', 'x-clip-dur'), 10) || 0));
    await env.CLIPS_KV.put('m:' + id, JSON.stringify({ mime: EXT_MIME[ext], size: r.total, partes: r.partes, dur, origen: txt(url.searchParams.get('origen'), 20) || 'cloud' }));
    const video = BASE + '/v1/archivo/' + id;
    const titulo = txt(decodificar(q('titulo', 'x-clip-titulo') || ''), 100) || 'Clip';
    const publico = String(q('publico', 'x-clip-publico') ?? '1') === '0' ? 0 : 1;
    await env.DB.prepare(
      "INSERT INTO integ_clips (id, auth0_sub, nick, url, plataforma, embed, miniatura, titulo, juego, publico, video) VALUES (?, ?, ?, ?, 'subido', NULL, NULL, ?, ?, ?, ?)"
    ).bind(id, yo.sub, yo.nick || 'Jugador', video, titulo, juegoValido(q('juego', 'x-clip-juego')), publico, video).run();
    return json({ ok: true, id, video, mb: Math.round((r.total / 1048576) * 10) / 10, mini: BASE + '/v1/clips/' + id + '/mini' });
  }

  const mPut = p.match(/^\/v1\/clips\/([a-f0-9]{32})\/mini$/);
  if (mPut && (m === 'PUT' || m === 'POST')) {
    const fila = await env.DB.prepare('SELECT auth0_sub FROM integ_clips WHERE id = ?').bind(mPut[1]).first();
    if (!fila || (fila.auth0_sub !== yo.sub && !yo.owner)) return json({ ok: false, error: 'no_encontrado' }, 404);
    const b = await req.arrayBuffer();
    if (!b.byteLength || b.byteLength > MAX_MINI) return json({ ok: false, error: 'miniatura_no_valida' }, 400);
    await env.CLIPS_KV.put('t:' + mPut[1], b);
    await env.DB.prepare('UPDATE integ_clips SET miniatura = ? WHERE id = ?').bind(BASE + '/v1/mini/' + mPut[1], mPut[1]).run();
    return json({ ok: true });
  }

  if (p === '/v1/clips' && m === 'GET') {
    const rs = await env.DB.prepare("SELECT id, titulo, juego, video, miniatura, publico, creado FROM integ_clips WHERE auth0_sub = ? AND plataforma = 'subido' ORDER BY creado DESC LIMIT 100").bind(yo.sub).all();
    return json({ ok: true, clips: rs.results || [] });
  }

  const mDel = p.match(/^\/v1\/clips\/([a-f0-9]{32})$/);
  if (mDel && m === 'DELETE') {
    const fila = await env.DB.prepare("SELECT auth0_sub FROM integ_clips WHERE id = ? AND plataforma = 'subido'").bind(mDel[1]).first();
    if (!fila || (fila.auth0_sub !== yo.sub && !yo.owner)) return json({ ok: false, error: 'no_encontrado' }, 404);
    const meta = await env.CLIPS_KV.get('m:' + mDel[1], { type: 'json' });
    await borrarClip(env, mDel[1], meta && meta.partes);
    return json({ ok: true });
  }

  return json({ ok: false, error: 'no_encontrado' }, 404);
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
    let res;
    try { res = await rutas(req, env, new URL(req.url)); }
    catch (e) {
      console.error(JSON.stringify({ tipo: 'clipper_cloud_error', error: String(e && e.message || e) }));
      res = json({ ok: false, error: 'error_interno' }, 500);
    }
    res = new Response(res.body, res);
    for (const [k, v] of Object.entries(cors(req))) res.headers.set(k, v);
    return res;
  },
};
